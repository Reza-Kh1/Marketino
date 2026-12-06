import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import Redis from "ioredis";

// auth/login-attempt.service.ts
const MAX_FAILS = 5;
const LOCK_SEC = 15 * 60;

@Injectable()
export class LoginAttemptService {
  constructor(private readonly redis: Redis) {}
  private key = (id: string, ip: string) => `login:f:${id.toLowerCase().trim()}:${ip}`;

  async assertNotLocked(id: string, ip: string) {
    const n = Number((await this.redis.get(this.key(id, ip))) || 0);
    if (n >= MAX_FAILS) {
      const ttl = await this.redis.ttl(this.key(id, ip));
      throw new HttpException(`تلاش بیش از حد؛ ${Math.ceil(Math.max(ttl, 1) / 60)} دقیقه دیگر دوباره امتحان کنید`,
        HttpStatus.TOO_MANY_REQUESTS);
    }
  }
  async fail(id: string, ip: string) {
    const k = this.key(id, ip);
    const p = this.redis.pipeline();
    p.incr(k); p.expire(k, LOCK_SEC, 'NX');   // پنجره از اولین شکست شروع می‌شود
    await p.exec();
  }
  clear(id: string, ip: string) { return this.redis.del(this.key(id, ip)); }
}