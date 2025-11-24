import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { GitHubStrategy } from './strategies/github.strategy';
import { TokenService } from './services/token.service';
import { SessionService } from './services/session.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { Session } from './entities/session.entity';
import { CleanupTasks } from './tasks/cleanup.tasks';

@Global() // Make AuthModule global so JwtModule is available everywhere
@Module({
  imports: [
    ConfigModule, // Import ConfigModule to use ConfigService
    UsersModule,
    PassportModule,
    ScheduleModule.forRoot(), // Enable cron jobs
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 10, // 10 requests per minute per user/IP
        // Uses in-memory storage
      },
    ]),
    TypeOrmModule.forFeature([RefreshToken, Session]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    SessionService,
    JwtStrategy,
    // Conditionally register OAuth strategies only if credentials are provided
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [GoogleStrategy]
      : []),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? [GitHubStrategy]
      : []),
    CleanupTasks,
  ],
  exports: [
    AuthService,
    TokenService,
    SessionService,
    PassportModule,
    JwtModule,
    JwtStrategy,
  ],
})
export class AuthModule {}
