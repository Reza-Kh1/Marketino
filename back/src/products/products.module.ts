/**
 * ProductsModule - ماژول مدیریت محصولات
 */
import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { CountersService } from '@/counters/counters.service';
import { CountersModule } from '@/counters/counters.module';

@Module({
  imports: [CountersModule],
  controllers: [ProductsController,],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule { }
