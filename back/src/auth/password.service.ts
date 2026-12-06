// auth/password.service.ts
import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordService {
  private readonly rounds = Number(process.env.BCRYPT_ROUNDS) || 12;
  private readonly dummy = bcrypt.hashSync('dummy-password', this.rounds); // یک‌بار در startup

  hash(plain: string) { return bcrypt.hash(plain, this.rounds); }       // روی threadpool
  compare(plain: string, hash: string) { return bcrypt.compare(plain, hash); }
  async fakeCompare(plain: string) { await bcrypt.compare(plain, this.dummy); return false; }
  needsRehash(hash: string) { return bcrypt.getRounds(hash) < this.rounds; }
}