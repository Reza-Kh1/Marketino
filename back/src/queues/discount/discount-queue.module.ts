import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DiscountQueueService } from './discount-queue.service';
import { DiscountProcessor } from './discount.processor';
import { DISCOUNT_QUEUE } from './discount.constants';
import { OffersModule } from '../../offers/offers.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: DISCOUNT_QUEUE,
      defaultJobOptions: {
        attempts: 5,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: { count: 1000, age: 3600 },
        removeOnFail: { count: 5000 },
      },
    }),
    OffersModule, // PrismaModule سراسری است
  ],
  providers: [DiscountQueueService, DiscountProcessor],
  exports: [DiscountQueueService],
})
export class DiscountQueueModule {}
