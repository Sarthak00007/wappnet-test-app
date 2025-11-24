import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  async validate(payload: any) {
    console.log('JWT Strategy - Validating payload:', payload);
    if (!payload || !payload.sub) {
      console.error('JWT Strategy - Invalid payload: missing sub');
      throw new UnauthorizedException('Invalid token payload');
    }

    const user = await this.authService.validateUser(payload.sub);
    if (!user) {
      console.error('JWT Strategy - User not found:', payload.sub);
      throw new UnauthorizedException('User not found');
    }

    console.log('JWT Strategy - User validated:', user.id, 'Role:', user.role);
    return { 
      id: user.id, 
      email: user.email,
      role: user.role || Role.USER, // Ensure role is always set
    };
  }
}
