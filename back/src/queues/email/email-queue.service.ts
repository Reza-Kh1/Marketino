import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { EMAIL_JOB, EMAIL_QUEUE } from './email.constants';

export type OtpEmailJob = {
  to: string;
  code: string;
  purpose: 'auth' | 'reset' | 'verify';
  lang?: string;
};

@Injectable()
export class EmailQueueService {
  constructor(@InjectQueue(EMAIL_QUEUE) private readonly queue: Queue) { }

  async enqueueOtp(data: OtpEmailJob) {
    await this.queue.add(EMAIL_JOB.OTP, data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5_000 },
      removeOnComplete: true,
      removeOnFail: { age: 24 * 3600, count: 200 },
    });
  }

  async enqueueWelcome(to: string, username: string, lang = 'fa') {
    await this.queue.add(
      EMAIL_JOB.WELCOME,
      { to, username, lang },
      {
        attempts: 2,
        removeOnComplete: { count: 50 },
        removeOnFail: { count: 50 },
      },
    );
  }
}