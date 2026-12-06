/**
 * AuthModule - ماژول احراز هویت
 * شامل Local Strategy، JWT Strategy، Google OAuth و OTP
 */
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { EmailModule } from '@/email/email.module';
import { EmailQueueModule } from '@/queues/email/email-queue.module';
import { OtpRateService } from '@/queues/email/otp-rate.service';
import { RedisModule } from '@/redis/redis.module';
import { LoginAttemptService } from './login-attempt.service';
import { PasswordService } from './password.service';

@Module({
  imports: [
    EmailQueueModule, // 👈 EmailQueueService را export می‌کند
    EmailModule, RedisModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-jwt-key',
      signOptions: {
        expiresIn: process.env.JWT_EXPIRES_IN || '30d',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, GoogleStrategy, OtpRateService, LoginAttemptService, PasswordService],
  exports: [AuthService, JwtModule, PasswordService],
})
export class AuthModule { }
