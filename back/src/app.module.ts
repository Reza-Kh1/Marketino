/**
 * AppModule - ماژول اصلی برنامه
 * تمام ماژول‌های برنامه در اینجا import می‌شوند
 */
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { EmailModule } from './email/email.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AddressesModule } from './addresses/addresses.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { ReviewsModule } from './reviews/reviews.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { WalletModule } from './wallet/wallet.module';
import { DiscountsModule } from './discounts/discounts.module';
import { AdminModule } from './admin/admin.module';
import { MediaModule } from './media/media.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BrandsModule } from './brand/brand.module';
import { ConfigModules } from './common/config/config.module';
import { ReportModule } from './report/report.module';
import { TicketModule } from './tickets/ticket.module';
import { ColorsModule } from './colors/colors.module';
import { RedisModule } from './redis/redis.module';
import { DiscountQueueModule } from './queues/discount/discount-queue.module';
import { VariantsModule } from './variants/variants.module';
import { SearchModule } from './search/search.module';
import { SettingModule } from './settings/setting.module';
import { StoreModule } from './store/store.module';
import { ShippingModule } from './shipping/shipping.module';
import { ProvinceModule } from './province/province.module';
import { BankAccountModule } from './bankAccount/bank_account.module';
import { SettlementQueueModule } from './queues/settlement/settlement-queue.module';
import { CountersModule } from './counters/counters.module';
import { APP_GUARD } from '@nestjs/core'; // برای فعال‌سازی سراسری Guard
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import Redis from 'ioredis';
import { PaymentsModule } from './payments/payments.module';
import { ReleaseQueueModule } from './queues/release/release-queue.module';
import { QnaModule } from './qna/qna.module';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      inject: [Redis], // اگر Redis را از ماژول دیگری inject می‌کنید
      useFactory: (redis: Redis) => ({
        throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
        storage: new ThrottlerStorageRedisService(redis),
      }),
    }),
    // ماژول‌های برنامه
    ReleaseQueueModule, PaymentsModule,
    RedisModule,
    DiscountQueueModule,
    SettlementQueueModule,
    PrismaModule,
    CountersModule,
    EmailModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    VariantsModule,
    CategoriesModule,
    CartModule,
    OrdersModule,
    ReviewsModule,
    WishlistModule,
    WalletModule,
    DiscountsModule,
    AdminModule,
    ConfigModules,
    MediaModule,
    AddressesModule,
    BrandsModule,
    ReportModule,
    TicketModule,
    QnaModule,
    ColorsModule,
    SearchModule,
    SettingModule,
    StoreModule,
    ShippingModule,
    ProvinceModule,
    BankAccountModule
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule { }
