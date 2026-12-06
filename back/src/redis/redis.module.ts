import { Global, Logger, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import Redis from 'ioredis';

const logger = new Logger('Redis');

const connection = () => ({
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB) || 0,
});

@Global()
@Module({
  imports: [BullModule.forRoot({ connection: connection() })],
  providers: [
    {
      provide: Redis,
      useFactory: () => {
        // این کلاینت برای کش/rate-limit/شمارنده‌هاست (نه BullMQ). BullMQ اتصال خودش را دارد.
        const r = new Redis({ ...connection(), maxRetriesPerRequest: 2 });
        r.on('error', (e) => logger.warn(`redis error: ${e.message}`)); // بدون این، خطا unhandled می‌شود
        return r;
      },
    },
  ],
  exports: [BullModule, Redis],
})
export class RedisModule {}
