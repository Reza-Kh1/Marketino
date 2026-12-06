import { Module } from '@nestjs/common';
import { DiscountsController } from './discounts.controller';
import { DiscountsService } from './discounts.service';
import { DiscountQueueModule } from '@/queues/discount/discount-queue.module';
import { OffersModule } from '@/offers/offers.module';

@Module({
  imports: [DiscountQueueModule, OffersModule],
  controllers: [DiscountsController],
  providers: [DiscountsService],
  exports: [DiscountsService],
})
export class DiscountsModule {}
