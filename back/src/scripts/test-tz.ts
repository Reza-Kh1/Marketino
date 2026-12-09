// scripts/test-tz.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const discountId = process.argv[2];
    if (!discountId) {
        console.error('Usage: npx ts-node scripts/test-tz.ts <discountId>');
        process.exit(1);
    }

    const rows = await prisma.$queryRaw<any[]>`
    SELECT
      now() AS pg_now,
      (now() AT TIME ZONE 'UTC') AS pg_now_utc,
      current_setting('TimeZone') AS pg_tz,
      d.starts_at, d.ends_at, d.is_active,
      (d.starts_at <= now()) AS starts_ok_now,
      (d.starts_at <= (now() AT TIME ZONE 'UTC')) AS starts_ok_utc,
      (d.ends_at >= now()) AS ends_ok_now,
      extract(epoch from (d.starts_at - now()))::float AS diff_starts_seconds
    FROM discount_codes d
    WHERE d.id = ${discountId}
  `;

    const col = await prisma.$queryRaw<any[]>`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_name = 'discount_codes'
      AND column_name IN ('starts_at','ends_at')
  `;

    console.log('--- Node ---');
    console.log({ nodeNow: new Date().toISOString(), nodeTz: Intl.DateTimeFormat().resolvedOptions().timeZone });
    console.log('--- Postgres ---');
    console.log(rows[0]);
    console.log('--- Column Types ---');
    console.log(col);
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());