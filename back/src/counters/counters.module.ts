import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from '../prisma/prisma.module';
import { COUNTERS_QUEUE } from './counters.constants';
import { CountersService } from './counters.service';
import { CountersFlushService } from './counters-flush.service';
import { CountersQueueService } from './counters-queue.service';
import { CountersProcessor } from './counters.processor';

@Module({
  imports: [BullModule.registerQueue({ name: COUNTERS_QUEUE }), PrismaModule], // Redis سراسری است
  providers: [CountersService, CountersFlushService, CountersQueueService, CountersProcessor],
  exports: [CountersService],
})
export class CountersModule {}