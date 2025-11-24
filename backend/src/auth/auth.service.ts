import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TokenService } from './services/token.service';
import { SessionService } from './services/session.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private tokenService: TokenService,
    private sessionService: SessionService,
  ) {}

  async register(registerDto: RegisterDto, ipAddress?: string, userAgent?: string) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new UnauthorizedException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      email: registerDto.email,
      name: registerDto.name,
      password: hashedPassword,
    });

    // Generate token pair with refresh token
    const tokens = await this.tokenService.generateTokenPair(user.id, user.email);

    // Create session
    await this.sessionService.createSession(user.id, ipAddress, userAgent);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user has OAuth-only account
    if (!user.password) {
      throw new UnauthorizedException(
        'This account uses OAuth authentication. Please sign in with Google or GitHub.',
      );
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate token pair with refresh token
    const tokens = await this.tokenService.generateTokenPair(user.id, user.email);

    // Create session
    await this.sessionService.createSession(user.id, ipAddress, userAgent);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refreshTokens(refreshToken: string) {
    return this.tokenService.refreshAccessToken(refreshToken);
  }

  async logout(refreshToken: string, userId: string) {
    // Revoke refresh token
    if (refreshToken) {
      await this.tokenService.revokeRefreshToken(refreshToken);
    }

    // Deactivate all user sessions
    await this.sessionService.deactivateAllUserSessions(userId);
  }

  async validateUser(userId: string) {
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }

  async validateOAuthUser(provider: string, providerId: string, email: string, name: string) {
    // Check if user exists by OAuth ID
    let user = await this.usersService.findByOAuthId(provider, providerId);

    if (!user) {
      // Check if user exists by email
      user = await this.usersService.findByEmail(email);
      if (user) {
        // Link OAuth account to existing user
        user.oauthProvider = provider;
        user.oauthId = providerId;
        await this.usersService.update(user.id, user);
      } else {
        // Create new user (no password for OAuth users)
        user = await this.usersService.create({
          email,
          name,
          oauthProvider: provider,
          oauthId: providerId,
        });
      }
    }

    return user;
  }
}
