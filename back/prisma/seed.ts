import { PrismaClient, UserRole, StoreStatus, ProductCondition, ProductStatus, StatusDiscount, DiscountType, ImageUseCase, ReviewApproval, Prisma, OfferStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
// superadmin@marketino.ir
// seller1@marketino.ir
// seller2@marketino.ir
const images = [
  'marketino/image/2026/07/images-1-853487-2020.jpg',
  'marketino/image/2026/07/images-10-817629-1874.jpg',
  'marketino/image/2026/07/images-11-816559-3402.jpg',
  'marketino/image/2026/07/images-12-815550-8157.jpg',
  'marketino/image/2026/07/images-13-818376-8872.jpg',
  'marketino/image/2026/07/images-14-814312-8790.jpg',
  'marketino/image/2026/07/images-15-813758-9368.jpg',
  'marketino/image/2026/07/images-2-852916-9207.jpg',
  'marketino/image/2026/07/images-3-851310-1553.jpg',
  'marketino/image/2026/07/images-4-851822-9497.jpg',
  'marketino/image/2026/07/images-5-850293-7598.jpg',
  'marketino/image/2026/07/images-6-849343-1990.jpg',
  'marketino/image/2026/07/images-7-820836-5261.jpg',
  'marketino/image/2026/07/images-8-819756-8033.jpg',
  'marketino/image/2026/07/images-854433-3345.jpg',
  'marketino/image/2026/07/images-9-820133-6613.jpg',
];

async function main() {
  console.log('Starting seed...');

  // ==================== PROVINCES & CITIES ====================
  const provinceData = [
    { name: 'مرکزی', cities: [{ name: 'اراک' }, { name: 'آشتیان' }, { name: 'تفرش' }, { name: 'خمین' }, { name: 'دلیجان' }, { name: 'ساوه' }, { name: 'شازند' }, { name: 'محلات' }, { name: 'زرندیه' }, { name: 'کمیجان' }, { name: 'خنداب' }, { name: 'فراهان' }] },
    { name: 'گیلان', cities: [{ name: 'آستارا' }, { name: 'آستانه اشرفیه' }, { name: 'بندرانزلی' }, { name: 'طوالش' }, { name: 'رشت' }, { name: 'رودبار' }, { name: 'رودسر' }, { name: 'صومعه سرا' }, { name: 'فومن' }, { name: 'لنگرود' }, { name: 'لاهیجان' }, { name: 'شفت' }, { name: 'املش' }, { name: 'رضوانشهر' }, { name: 'سیاهکل' }, { name: 'ماسال' }, { name: 'خمام' }] },
    { name: 'مازندران', cities: [{ name: 'آمل' }, { name: 'بابل' }, { name: 'بهشهر' }, { name: 'تنکابن' }, { name: 'رامسر' }, { name: 'ساری' }, { name: 'سوادکوه' }, { name: 'قایم شهر' }, { name: 'نور' }, { name: 'نوشهر' }, { name: 'بابلسر' }, { name: 'محمودآباد' }, { name: 'نکا' }, { name: 'چالوس' }, { name: 'جویبار' }, { name: 'گلوگاه' }, { name: 'فریدونکنار' }, { name: 'عباس آباد' }, { name: 'میاندورود' }, { name: 'سیمرغ' }, { name: 'سوادکوه شمالی' }, { name: 'کلاردشت' }] },
    { name: 'آذربایجان شرقی', cities: [{ name: 'اهر' }, { name: 'تبریز' }, { name: 'سراب' }, { name: 'مراغه' }, { name: 'مرند' }, { name: 'میانه' }, { name: 'هشترود' }, { name: 'بناب' }, { name: 'بستان آباد' }, { name: 'شبستر' }, { name: 'کلیبر' }, { name: 'هریس' }, { name: 'جلفا' }, { name: 'ملکان' }, { name: 'آذرشهر' }, { name: 'اسکو' }, { name: 'چاراویماق' }, { name: 'ورزقان' }, { name: 'عجب شیر' }, { name: 'خدا آفرین' }, { name: 'هوراند' }, { name: 'لیلان' }, { name: 'ترکمانچای' }] },
    { name: 'آذربایجان غربی', cities: [{ name: 'ارومیه' }, { name: 'پیرانشهر' }, { name: 'خوی' }, { name: 'سردشت' }, { name: 'سلماس' }, { name: 'ماکو' }, { name: 'مهاباد' }, { name: 'میاندوآب' }, { name: 'نقده' }, { name: 'بوکان' }, { name: 'شاهین دژ' }, { name: 'تکاب' }, { name: 'اشنویه' }, { name: 'چالدران' }, { name: 'پلدشت' }, { name: 'چایپاره' }, { name: 'شوط' }, { name: 'چهاربرج' }, { name: 'باروق' }, { name: 'میرآباد' }] },
    { name: 'کرمانشاه', cities: [{ name: 'اسلام آبادغرب' }, { name: 'کرمانشاه' }, { name: 'پاوه' }, { name: 'سرپل ذهاب' }, { name: 'سنقر' }, { name: 'قصرشیرین' }, { name: 'کنگاور' }, { name: 'گیلانغرب' }, { name: 'جوانرود' }, { name: 'صحنه' }, { name: 'هرسین' }, { name: 'ثلاث باباجانی' }, { name: 'دالاهو' }, { name: 'روانسر' }] },
    { name: 'خوزستان', cities: [{ name: 'آبادان' }, { name: 'اندیمشک' }, { name: 'اهواز' }, { name: 'ایذه' }, { name: 'بندر ماهشهر' }, { name: 'بهبهان' }, { name: 'خرمشهر' }, { name: 'دزفول' }, { name: 'دشت آزادگان' }, { name: 'رامهرمز' }, { name: 'شادگان' }, { name: 'شوشتر' }, { name: 'مسجدسلیمان' }, { name: 'شوش' }, { name: 'باغ ملک' }, { name: 'امیدیه' }, { name: 'لالی' }, { name: 'هندیجان' }, { name: 'رامشیر' }, { name: 'گتوند' }, { name: 'اندیکا' }, { name: 'هفتکل' }, { name: 'هویزه' }, { name: 'باوی' }, { name: 'حمیدیه' }, { name: 'آغاجاری' }, { name: 'کارون' }, { name: 'کرخه' }, { name: 'دزپارت' }, { name: 'صیدون' }] },
    { name: 'فارس', cities: [{ name: 'آباده' }, { name: 'استهبان' }, { name: 'اقلید' }, { name: 'جهرم' }, { name: 'داراب' }, { name: 'سپیدان' }, { name: 'شیراز' }, { name: 'فسا' }, { name: 'فیروزآباد' }, { name: 'کازرون' }, { name: 'لارستان' }, { name: 'مرودشت' }, { name: 'ممسنی' }, { name: 'نی ریز' }, { name: 'لامرد' }, { name: 'بوانات' }, { name: 'ارسنجان' }, { name: 'خرم بید' }, { name: 'زرین دشت' }, { name: 'قیرو کارزین' }, { name: 'مهر' }, { name: 'فراشبند' }, { name: 'پاسارگاد' }, { name: 'خنج' }, { name: 'سروستان' }, { name: 'رستم' }, { name: 'گراش' }, { name: 'کوار' }, { name: 'خرامه' }, { name: 'زرقان' }, { name: 'بیضاء' }, { name: 'سرچهان' }, { name: 'کوه چنار' }, { name: 'خفر' }, { name: 'بختگان' }, { name: 'اوز' }, { name: 'جویم' }] },
    { name: 'کرمان', cities: [{ name: 'بافت' }, { name: 'بم' }, { name: 'جیرفت' }, { name: 'رفسنجان' }, { name: 'زرند' }, { name: 'سیرجان' }, { name: 'شهربابک' }, { name: 'کرمان' }, { name: 'کهنوج' }, { name: 'بردسیر' }, { name: 'راور' }, { name: 'عنبرآباد' }, { name: 'منوجان' }, { name: 'کوهبنان' }, { name: 'رودبارجنوب' }, { name: 'قلعه گنج' }, { name: 'ریگان' }, { name: 'رابر' }, { name: 'فهرج' }, { name: 'انار' }, { name: 'نرماشیر' }, { name: 'فاریاب' }, { name: 'ارزوییه' }, { name: 'گنبکی' }, { name: 'جازموریان' }] },
    { name: 'خراسان رضوی', cities: [{ name: 'تایباد' }, { name: 'تربت حیدریه' }, { name: 'تربت جام' }, { name: 'درگز' }, { name: 'سبزوار' }, { name: 'قوچان' }, { name: 'کاشمر' }, { name: 'گناباد' }, { name: 'مشهد' }, { name: 'نیشابور' }, { name: 'چناران' }, { name: 'خواف' }, { name: 'سرخس' }, { name: 'فریمان' }, { name: 'بردسکن' }, { name: 'رشتخوار' }, { name: 'کلات' }, { name: 'خلیل آباد' }, { name: 'مه ولات' }, { name: 'بجستان' }, { name: 'طرقبه شاندیز' }, { name: 'فیروزه' }, { name: 'جغتای' }, { name: 'زاوه' }, { name: 'جوین' }, { name: 'باخرز' }, { name: 'خوشاب' }, { name: 'داورزن' }, { name: 'صالح آباد' }, { name: 'کوهسرخ' }, { name: 'زبرخان' }, { name: 'ششتمد' }, { name: 'گلبهار' }, { name: 'میان جلگه' }] },
    { name: 'اصفهان', cities: [{ name: 'اردستان' }, { name: 'اصفهان' }, { name: 'خمینی شهر' }, { name: 'خوانسار' }, { name: 'سمیرم' }, { name: 'فریدن' }, { name: 'فریدونشهر' }, { name: 'فلاورجان' }, { name: 'شهرضا' }, { name: 'کاشان' }, { name: 'گلپایگان' }, { name: 'لنجان' }, { name: 'نایین' }, { name: 'نجف آباد' }, { name: 'نطنز' }, { name: 'شاهین شهرو میمه' }, { name: 'مبارکه' }, { name: 'آران و بیدگل' }, { name: 'تیران وکرون' }, { name: 'چادگان' }, { name: 'دهاقان' }, { name: 'برخوار' }, { name: 'خور و بیابانک' }, { name: 'بویین و میاندشت' }, { name: 'کوهپایه' }, { name: 'جرقویه' }, { name: 'ورزنه' }, { name: 'هرند' }] },
    { name: 'سیستان و بلوچستان', cities: [{ name: 'ایرانشهر' }, { name: 'چاه بهار' }, { name: 'خاش' }, { name: 'زابل' }, { name: 'زاهدان' }, { name: 'سراوان' }, { name: 'نیک شهر' }, { name: 'راسک' }, { name: 'کنارک' }, { name: 'زهک' }, { name: 'هیرمند' }, { name: 'دلگان' }, { name: 'مهرستان' }, { name: 'سیب و سوران' }, { name: 'نیمروز' }, { name: 'هامون' }, { name: 'میرجاوه' }, { name: 'قصرقند' }, { name: 'فنوج' }, { name: 'بمپور' }, { name: 'تفتان' }, { name: 'دشتیاری' }, { name: 'سرباز' }, { name: 'گلشن' }, { name: 'لاشار' }, { name: 'زرآباد' }] },
    { name: 'کردستان', cities: [{ name: 'بانه' }, { name: 'بیجار' }, { name: 'سقز' }, { name: 'سنندج' }, { name: 'قروه' }, { name: 'مریوان' }, { name: 'دیواندره' }, { name: 'کامیاران' }, { name: 'سروآباد' }, { name: 'دهگلان' }] },
    { name: 'همدان', cities: [{ name: 'تویسرکان' }, { name: 'ملایر' }, { name: 'نهاوند' }, { name: 'همدان' }, { name: 'کبودرآهنگ' }, { name: 'اسدآباد' }, { name: 'بهار' }, { name: 'رزن' }, { name: 'فامنین' }, { name: 'درگزین' }] },
    { name: 'چهارمحال و بختیاری', cities: [{ name: 'بروجن' }, { name: 'شهرکرد' }, { name: 'فارسان' }, { name: 'لردگان' }, { name: 'اردل' }, { name: 'کوهرنگ' }, { name: 'کیار' }, { name: 'سامان' }, { name: 'بن' }, { name: 'خانمیرزا' }, { name: 'فلارد' }, { name: 'فرخ شهر' }] },
    { name: 'لرستان', cities: [{ name: 'الیگودرز' }, { name: 'بروجرد' }, { name: 'خرم آباد' }, { name: 'دلفان' }, { name: 'دورود' }, { name: 'کوهدشت' }, { name: 'ازنا' }, { name: 'پلدختر' }, { name: 'سلسله' }, { name: 'چگنی' }, { name: 'رومشکان' }, { name: 'معمولان' }] },
    { name: 'ایلام', cities: [{ name: 'ایلام' }, { name: 'دره شهر' }, { name: 'دهلران' }, { name: 'چرداول' }, { name: 'مهران' }, { name: 'آبدانان' }, { name: 'ایوان' }, { name: 'ملکشاهی' }, { name: 'سیروان' }, { name: 'بدره' }, { name: 'هلیلان' }, { name: 'چوار' }] },
    { name: 'کهگیلویه و بویراحمد', cities: [{ name: 'بویراحمد' }, { name: 'کهگیلویه' }, { name: 'گچساران' }, { name: 'دنا' }, { name: 'بهمیی' }, { name: 'چرام' }, { name: 'باشت' }, { name: 'لنده' }, { name: 'مارگون' }] },
    { name: 'بوشهر', cities: [{ name: 'بوشهر' }, { name: 'تنگستان' }, { name: 'دشتستان' }, { name: 'دشتی' }, { name: 'دیر' }, { name: 'کنگان' }, { name: 'گناوه' }, { name: 'دیلم' }, { name: 'جم' }, { name: 'عسلویه' }] },
    { name: 'زنجان', cities: [{ name: 'ابهر' }, { name: 'خدابنده' }, { name: 'زنجان' }, { name: 'ایجرود' }, { name: 'خرمدره' }, { name: 'طارم' }, { name: 'ماهنشان' }, { name: 'سلطانیه' }] },
    { name: 'سمنان', cities: [{ name: 'دامغان' }, { name: 'سمنان' }, { name: 'شاهرود' }, { name: 'گرمسار' }, { name: 'مهدی شهر' }, { name: 'آرادان' }, { name: 'میامی' }, { name: 'سرخه' }] },
    { name: 'یزد', cities: [{ name: 'اردکان' }, { name: 'بافق' }, { name: 'تفت' }, { name: 'مهریز' }, { name: 'یزد' }, { name: 'میبد' }, { name: 'ابرکوه' }, { name: 'اشکذر' }, { name: 'خاتم' }, { name: 'بهاباد' }, { name: 'مروست' }, { name: 'زارچ' }] },
    { name: 'هرمزگان', cities: [{ name: 'ابوموسی' }, { name: 'بندر عباس' }, { name: 'بندر لنگه' }, { name: 'قشم' }, { name: 'میناب' }, { name: 'جاسک' }, { name: 'رودان' }, { name: 'حاجی آباد' }, { name: 'بستک' }, { name: 'خمیر' }, { name: 'پارسیان' }, { name: 'سیریک' }, { name: 'بشاگرد' }] },
    { name: 'تهران', cities: [{ name: 'تهران' }, { name: 'دماوند' }, { name: 'ری' }, { name: 'شمیرانات' }, { name: 'ورامین' }, { name: 'شهریار' }, { name: 'اسلامشهر' }, { name: 'رباط‌کریم' }, { name: 'پاکدشت' }, { name: 'فیروزکوه' }, { name: 'قدس' }, { name: 'ملارد' }, { name: 'پیشوا' }, { name: 'بهارستان' }, { name: 'پردیس' }, { name: 'قرچک' }] },
    { name: 'اردبیل', cities: [{ name: 'اردبیل' }, { name: 'بیله سوار' }, { name: 'خلخال' }, { name: 'مشگین شهر' }, { name: 'گرمی' }, { name: 'پارس آباد' }, { name: 'کوثر' }, { name: 'نمین' }, { name: 'نیر' }, { name: 'سرعین' }, { name: 'اصلاندوز' }, { name: 'انگوت' }] },
    { name: 'قم', cities: [{ name: 'قم' }, { name: 'جعفرآباد' }, { name: 'کهک' }] },
    { name: 'قزوین', cities: [{ name: 'بویین زهرا' }, { name: 'تاکستان' }, { name: 'قزوین' }, { name: 'آبیک' }, { name: 'البرز' }, { name: 'آوج' }] },
    { name: 'گلستان', cities: [{ name: 'بندرگز' }, { name: 'ترکمن' }, { name: 'علی آباد کتول' }, { name: 'کردکوی' }, { name: 'گرگان' }, { name: 'گنبدکاووس' }, { name: 'مینودشت' }, { name: 'آق قلا' }, { name: 'کلاله' }, { name: 'آزادشهر' }, { name: 'رامیان' }, { name: 'مراوه تپه' }, { name: 'گمیشان' }, { name: 'گالیکش' }] },
    { name: 'خراسان شمالی', cities: [{ name: 'اسفراین' }, { name: 'بجنورد' }, { name: 'جاجرم' }, { name: 'شیروان' }, { name: 'فاروج' }, { name: 'سملقان' }, { name: 'گرمه' }, { name: 'راز و جرگلان' }, { name: 'بام و صفی آباد' }, { name: 'مانه' }] },
    { name: 'خراسان جنوبی', cities: [{ name: 'بیرجند' }, { name: 'درمیان' }, { name: 'سربیشه' }, { name: 'قاینات' }, { name: 'نهبندان' }, { name: 'سرایان' }, { name: 'فردوس' }, { name: 'بشرویه' }, { name: 'زیرکوه' }, { name: 'خوسف' }, { name: 'طبس' }, { name: 'عشق آباد' }] },
    { name: 'البرز', cities: [{ name: 'کرج' }, { name: 'ساوجبلاغ' }, { name: 'نظرآباد' }, { name: 'طالقان' }, { name: 'اشتهارد' }, { name: 'فردیس' }, { name: 'چهارباغ' }] },
  ];

  const provinces: { id: string; name: string }[] = [];
  const citiesMap: Record<string, string> = {}; // name -> id

  for (const p of provinceData) {
    const province = await prisma.province.create({
      data: { name: p.name },
    });
    provinces.push({ id: province.id, name: p.name });

    for (const c of p.cities) {
      const city = await prisma.city.create({
        data: {
          name: c.name,
          provinceId: province.id,
        },
      });
      citiesMap[c.name] = city.id;
    }
  }
  console.log(`Created ${provinces.length} provinces and cities`);
  const salt = await bcrypt.genSalt(12);

  const hashedPassword = await bcrypt.hash('123', salt);
  // ==================== USERS (1 SuperAdmin + 2 Sellers) ====================
  const superAdmin = await prisma.user.create({
    data: {
      username: 'superadmin',
      email: 'superadmin@marketino.ir',
      password: hashedPassword,
      firstName: 'مدیر',
      lastName: 'سیستم',
      role: UserRole.superAdmin,
      isActive: true,
      isVerified: true,
      emailVerified: true,
    },
  });

  const seller1 = await prisma.user.create({
    data: {
      username: 'seller_tehran',
      email: 'seller1@marketino.ir',
      password: hashedPassword,
      firstName: 'علی',
      lastName: 'محمدی',
      phone: '09121234567',
      role: UserRole.seller,
      isActive: true,
      isVerified: true,
      emailVerified: true,
    },
  });

  const seller2 = await prisma.user.create({
    data: {
      username: 'seller_isfahan',
      email: 'seller2@marketino.ir',
      password: hashedPassword,
      firstName: 'مریم',
      lastName: 'احمدی',
      phone: '09131112233',
      role: UserRole.seller,
      isActive: true,
      isVerified: true,
      emailVerified: true,
    },
  });

  // ==================== BUYERS (for reviews) ====================
  const buyer1 = await prisma.user.create({
    data: {
      username: 'buyer1',
      email: 'buyer1@marketino.ir',
      password: hashedPassword,
      firstName: 'رضا',
      lastName: 'کریمی',
      role: UserRole.buyer,
      isActive: true,
      isVerified: true,
      emailVerified: true,
    },
  });

  const buyer2 = await prisma.user.create({
    data: {
      username: 'buyer2',
      email: 'buyer2@marketino.ir',
      password: hashedPassword,
      firstName: 'سارا',
      lastName: 'رضایی',
      role: UserRole.buyer,
      isActive: true,
      isVerified: true,
      emailVerified: true,
    },
  });

  const buyer3 = await prisma.user.create({
    data: {
      username: 'buyer3',
      email: 'buyer3@marketino.ir',
      password: hashedPassword,
      firstName: 'امیر',
      lastName: 'حسینی',
      role: UserRole.buyer,
      isActive: true,
      isVerified: true,
      emailVerified: true,
    },
  });

  const buyers = [buyer1, buyer2, buyer3];
  console.log('Created 3 buyers');

  console.log('Created 3 users (superAdmin + 2 sellers)');

  // ==================== STORES ====================
  const tehranProvince = provinces.find((p) => p.name === 'تهران')!;
  const isfahanProvince = provinces.find((p) => p.name === 'اصفهان')!;

  const store1 = await prisma.store.create({
    data: {
      slug: 'tehran-electronics',
      name: 'فروشگاه الکترونیک تهران',
      description: 'تامین‌کننده معتبر لوازم الکترونیکی و دیجیتال',
      nationalId: '1234567890',
      businessType: 'company',
      commissionRate: 8.5,
      status: StoreStatus.approved,
      isActive: true,
      isVerified: true,
      address: 'تهران، خیابان ولیعصر، پلاک ۱۲۰',
      phone: '02188776655',
      email: 'info@tehranelectronics.ir',
      taxRate: 9,
      ownerId: seller1.id,
      provinceId: tehranProvince.id,
      cityId: citiesMap['تهران'],
    },
  });

  const store2 = await prisma.store.create({
    data: {
      slug: 'isfahan-home',
      name: 'خانه و آشپزخانه اصفهان',
      description: 'محصولات باکیفیت خانه و آشپزخانه',
      nationalId: '0987654321',
      businessType: 'individual',
      commissionRate: 7.0,
      status: StoreStatus.approved,
      isActive: true,
      isVerified: true,
      address: 'اصفهان، خیابان چهارباغ، کوچه گلستان',
      phone: '03132221100',
      email: 'info@isfahanhome.ir',
      taxRate: 9,
      ownerId: seller2.id,
      provinceId: isfahanProvince.id,
      cityId: citiesMap['اصفهان'],
    },
  });

  // Store Ratings
  await prisma.storeRating.create({
    data: {
      storeId: store1.id,
      avgRating: 4.6,
      ratingTotal: 92,
      totalReviews: 20,
      productCount: 3,
      productQuality: 4.7,
      saleCount: 45,
    },
  });
  await prisma.storeRating.create({
    data: {
      storeId: store2.id,
      avgRating: 4.4,
      ratingTotal: 66,
      totalReviews: 15,
      productCount: 3,
      productQuality: 4.5,
      saleCount: 32,
    },
  });

  console.log('Created 2 stores with ratings');

  // ==================== WALLETS ====================
  await prisma.wallet.create({ data: { userId: seller1.id, balance: 12500000, pendingBalance: 850000 } });
  await prisma.wallet.create({ data: { userId: seller2.id, balance: 8700000, pendingBalance: 420000 } });
  await prisma.wallet.create({ data: { isPlatform: true, balance: 2500000, pendingBalance: 0 } });

  // ==================== CATEGORIES (3 levels, ~8 categories) ====================
  const catElectronics = await prisma.category.create({
    data: {
      name: 'الکترونیک',
      slug: 'electronics',
      sortOrder: 1,
      isActive: true,
    },
  });
  const catMobile = await prisma.category.create({
    data: {
      name: 'موبایل و تبلت',
      slug: 'mobile-tablet',
      parentId: catElectronics.id,
      ancestorIds: [catElectronics.id],
      sortOrder: 1,
      isActive: true,
    },
  });
  const catAccessories = await prisma.category.create({
    data: {
      name: 'لوازم جانبی موبایل',
      slug: 'mobile-accessories',
      parentId: catMobile.id,
      ancestorIds: [catElectronics.id, catMobile.id],
      sortOrder: 1,
      isActive: true,
    },
  });

  const catHome = await prisma.category.create({
    data: {
      name: 'خانه و آشپزخانه',
      slug: 'home-kitchen',
      sortOrder: 2,
      isActive: true,
    },
  });
  const catKitchen = await prisma.category.create({
    data: {
      name: 'لوازم آشپزخانه',
      slug: 'kitchen-appliances',
      parentId: catHome.id,
      ancestorIds: [catHome.id],
      sortOrder: 1,
      isActive: true,
    },
  });
  const catCookware = await prisma.category.create({
    data: {
      name: 'ظروف پخت و پز',
      slug: 'cookware',
      parentId: catKitchen.id,
      ancestorIds: [catHome.id, catKitchen.id],
      sortOrder: 1,
      isActive: true,
    },
  });

  const catFashion = await prisma.category.create({
    data: {
      name: 'مد و پوشاک',
      slug: 'fashion',
      sortOrder: 3,
      isActive: true,
    },
  });
  const catMen = await prisma.category.create({
    data: {
      name: 'پوشاک مردانه',
      slug: 'men-clothing',
      parentId: catFashion.id,
      ancestorIds: [catFashion.id],
      sortOrder: 1,
      isActive: true,
    },
  });

  console.log('Created categories (3 levels)');

  // ==================== BRANDS (20) ====================
  const brandNames = [
    { name: 'سامسونگ', slug: 'samsung' },
    { name: 'شیائومی', slug: 'xiaomi' },
    { name: 'اپل', slug: 'apple' },
    { name: 'هواوی', slug: 'huawei' },
    { name: 'سونی', slug: 'sony' },
    { name: 'ال‌جی', slug: 'lg' },
    { name: 'پاناسونیک', slug: 'panasonic' },
    { name: 'بوش', slug: 'bosch' },
    { name: 'فیلیپس', slug: 'philips' },
    { name: 'هایسنس', slug: 'hisense' },
    { name: 'هاکوپیان', slug: 'hakoupian' },
    { name: 'گراد', slug: 'grad' },
    { name: 'ماکسیم', slug: 'maxim' },
    { name: 'پاتن جامه', slug: 'patn-jameh' },
    { name: 'تولیپ', slug: 'tulip' },
    { name: 'زرین', slug: 'zarin' },
    { name: 'پارس خزر', slug: 'pars-khazar' },
    { name: 'اسنوا', slug: 'snowa' },
    { name: 'دوو', slug: 'daewoo' },
    { name: 'جی‌پلاس', slug: 'gplus' },
  ];

  const brands: { id: string }[] = []
  for (let i = 0; i < brandNames.length; i++) {
    const b = await prisma.brand.create({
      data: {
        name: brandNames[i].name,
        slug: brandNames[i].slug,
        sortOrder: i + 1,
      },
    });
    brands.push(b);
  }
  console.log('Created 20 brands');

  // ==================== COLORS (20) ====================
  const colorData = [
    { name: 'مشکی', hex: '#000000', slug: 'black' },
    { name: 'سفید', hex: '#FFFFFF', slug: 'white' },
    { name: 'قرمز', hex: '#FF0000', slug: 'red' },
    { name: 'آبی', hex: '#0000FF', slug: 'blue' },
    { name: 'سبز', hex: '#008000', slug: 'green' },
    { name: 'زرد', hex: '#FFFF00', slug: 'yellow' },
    { name: 'نارنجی', hex: '#FFA500', slug: 'orange' },
    { name: 'بنفش', hex: '#800080', slug: 'purple' },
    { name: 'صورتی', hex: '#FFC0CB', slug: 'pink' },
    { name: 'خاکستری', hex: '#808080', slug: 'gray' },
    { name: 'قهوه‌ای', hex: '#A52A2A', slug: 'brown' },
    { name: 'طلایی', hex: '#FFD700', slug: 'gold' },
    { name: 'نقره‌ای', hex: '#C0C0C0', slug: 'silver' },
    { name: 'سرمه‌ای', hex: '#000080', slug: 'navy' },
    { name: 'زیتونی', hex: '#808000', slug: 'olive' },
    { name: 'فیروزه‌ای', hex: '#40E0D0', slug: 'turquoise' },
    { name: 'بژ', hex: '#F5F5DC', slug: 'beige' },
    { name: 'کرم', hex: '#FFFDD0', slug: 'cream' },
    { name: 'ارغوانی', hex: '#800000', slug: 'maroon' },
    { name: 'آبی آسمانی', hex: '#87CEEB', slug: 'sky-blue' },
  ];

  const colors: { id: string }[] = []
  for (const c of colorData) {
    const color = await prisma.color.create({
      data: { name: c.name, hexCode: c.hex, slug: c.slug },
    });
    colors.push(color);
  }
  console.log('Created 20 colors');

  // ==================== ATTRIBUTE DEFINITIONS ====================
  const attrSize = await prisma.attributeDefinition.create({
    data: { key: 'size', label: 'سایز' },
  });
  const attrMaterial = await prisma.attributeDefinition.create({
    data: { key: 'material', label: 'جنس' },
  });
  const attrWarranty = await prisma.attributeDefinition.create({
    data: { key: 'warranty', label: 'گارانتی' },
  });
  const attrCapacity = await prisma.attributeDefinition.create({
    data: { key: 'capacity', label: 'ظرفیت' },
  });

  // Connect attributes to categories (many-to-many)
  await prisma.category.update({
    where: { id: catAccessories.id },
    data: { attributeDefinitions: { connect: [{ id: attrSize.id }, { id: attrMaterial.id }, { id: attrWarranty.id }] } },
  });
  await prisma.category.update({
    where: { id: catCookware.id },
    data: { attributeDefinitions: { connect: [{ id: attrMaterial.id }, { id: attrCapacity.id }, { id: attrWarranty.id }] } },
  });
  await prisma.category.update({
    where: { id: catMen.id },
    data: { attributeDefinitions: { connect: [{ id: attrSize.id }, { id: attrMaterial.id }] } },
  });

  console.log('Created attribute definitions');

  // ==================== PRODUCTS (3 per store = 6) ====================
  // Store 1 products (Electronics)
  const product1 = await prisma.product.create({
    data: {
      title: 'گوشی موبایل سامسونگ گلکسی A54',
      slug: 'samsung-galaxy-a54',
      description: 'گوشی هوشمند سامسونگ با صفحه‌نمایش ۶.۴ اینچی و دوربین سه‌گانه',
      originalPrice: 18500000,
      minPrice: 17200000,
      discountPercent: '7',
      condition: ProductCondition.new,
      status: ProductStatus.approved,
      isFeatured: true,
      categoryId: catMobile.id,
      brandId: brands[0].id,
      createdByStoreId: store1.id,
      rating: 4.5,
      reviewCount: 3,
      saleCount: 28,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      title: 'هندزفری بی‌سیم شیائومی',
      slug: 'xiaomi-wireless-earbuds',
      description: 'هندزفری بلوتوثی با کیفیت صدای عالی و باتری طولانی',
      originalPrice: 1450000,
      minPrice: 1290000,
      discountPercent: '11',
      condition: ProductCondition.new,
      status: ProductStatus.approved,
      categoryId: catAccessories.id,
      brandId: brands[1].id,
      createdByStoreId: store1.id,
      rating: 4.3,
      reviewCount: 3,
      saleCount: 67,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      title: 'شارژر سریع ۶۵ وات',
      slug: 'fast-charger-65w',
      description: 'شارژر دیواری سریع سازگار با اکثر گوشی‌های اندروید',
      originalPrice: 890000,
      minPrice: 790000,
      condition: ProductCondition.new,
      status: ProductStatus.approved,
      categoryId: catAccessories.id,
      brandId: brands[1].id,
      createdByStoreId: store1.id,
      rating: 4.7,
      reviewCount: 3,
      saleCount: 112,
    },
  });

  // Store 2 products (Home)
  const product4 = await prisma.product.create({
    data: {
      title: 'سرویس قابلمه ۸ پارچه استیل',
      slug: 'cookware-set-8pcs',
      description: 'سرویس قابلمه استیل ضدزنگ با درب شیشه‌ای',
      originalPrice: 4200000,
      minPrice: 3850000,
      discountPercent: '8',
      condition: ProductCondition.new,
      status: ProductStatus.approved,
      isFeatured: true,
      categoryId: catCookware.id,
      brandId: brands[15].id,
      createdByStoreId: store2.id,
      rating: 4.6,
      reviewCount: 3,
      saleCount: 19,
    },
  });

  const product5 = await prisma.product.create({
    data: {
      title: 'کتری برقی پارس خزر',
      slug: 'pars-khazar-kettle',
      description: 'کتری برقی ۱.۷ لیتری با بدنه استیل',
      originalPrice: 1650000,
      minPrice: 1490000,
      condition: ProductCondition.new,
      status: ProductStatus.approved,
      categoryId: catKitchen.id,
      brandId: brands[16].id,
      createdByStoreId: store2.id,
      rating: 4.4,
      reviewCount: 3,
      saleCount: 41,
    },
  });

  const product6 = await prisma.product.create({
    data: {
      title: 'پیراهن مردانه رسمی هاکوپیان',
      slug: 'hakoupian-men-shirt',
      description: 'پیراهن رسمی مردانه با پارچه باکیفیت و دوخت عالی',
      originalPrice: 2850000,
      minPrice: 2590000,
      discountPercent: '9',
      condition: ProductCondition.new,
      status: ProductStatus.approved,
      categoryId: catMen.id,
      brandId: brands[10].id,
      createdByStoreId: store2.id,
      rating: 4.8,
      reviewCount: 3,
      saleCount: 23,
    },
  });

  const products = [product1, product2, product3, product4, product5, product6];
  console.log('Created 6 products');

  // ==================== PRODUCT VARIANTS + ATTRIBUTE VALUES ====================
  async function createVariant(
    productId: string,
    storeId: string,
    name: string,
    price: number,
    quantity: number,
    colorId: string | null,
    attrs: { attrId: string; value: string }[],
    discountId?: string,
  ) {
    // variantKey باید بر اساس colorId + attributeها ساخته شود (همان منطق برنامه اصلی)
    const attrKey = attrs
      .map((a) => `${a.attrId}=${a.value}`)
      .sort()
      .join(';');
    const variantKey = `${colorId ?? 'none'}|${attrKey}`;

    const variant = await prisma.productVariant.create({
      data: {
        productId,
        name,
        colorId,
        variantKey,
      },
    });

    for (const a of attrs) {
      await prisma.variantAttributeValue.create({
        data: {
          variantId: variant.id,
          attributeId: a.attrId,
          value: a.value,
        },
      });
    }

    // ✅ ساخت Offer برای فروشنده (به جای price/quantity در variant)
    await prisma.offer.create({
      data: {
        productId,
        variantId: variant.id,
        storeId,
        price,
        effectivePrice: price,
        quantity,
        status: OfferStatus.active,
        discountId: discountId ?? null,
      },
    });

    return variant;
  }

  // Product 1 variants
  await createVariant(product1.id, store1.id, 'مشکی - ۱۲۸ گیگ', 17200000, 15, colors[0].id, [
    { attrId: attrCapacity.id, value: '۱۲۸ گیگابایت' },
    { attrId: attrWarranty.id, value: '۱۸ ماه گارانتی' },
  ]);

  await createVariant(product1.id, store1.id, 'آبی - ۲۵۶ گیگ', 18900000, 8, colors[3].id, [
    { attrId: attrCapacity.id, value: '۲۵۶ گیگابایت' },
    { attrId: attrWarranty.id, value: '۱۸ ماه گارانتی' },
  ]);

  // Product 2 (store1)
  await createVariant(product2.id, store1.id, 'سفید', 1290000, 40, colors[1].id, [
    { attrId: attrWarranty.id, value: '۱۲ ماه گارانتی' },
  ]);
  await createVariant(product2.id, store1.id, 'مشکی', 1290000, 35, colors[0].id, [
    { attrId: attrWarranty.id, value: '۱۲ ماه گارانتی' },
  ]);

  // Product 3 (store1)
  await createVariant(product3.id, store1.id, 'سفید', 790000, 60, colors[1].id, [
    { attrId: attrWarranty.id, value: '۶ ماه گارانتی' },
  ]);

  // Product 4 (store2)
  await createVariant(product4.id, store2.id, 'استیل براق', 3850000, 12, colors[12].id, [
    { attrId: attrMaterial.id, value: 'استیل ضدزنگ' },
    { attrId: attrCapacity.id, value: '۸ پارچه' },
    { attrId: attrWarranty.id, value: '۲۴ ماه گارانتی' },
  ]);

  // Product 5 (store2)
  await createVariant(product5.id, store2.id, 'استیل', 1490000, 25, colors[12].id, [
    { attrId: attrMaterial.id, value: 'استیل' },
    { attrId: attrCapacity.id, value: '۱.۷ لیتر' },
    { attrId: attrWarranty.id, value: '۱۲ ماه گارانتی' },
  ]);

  // Product 6 (store2)
  await createVariant(product6.id, store2.id, 'سفید - سایز L', 2590000, 18, colors[1].id, [
    { attrId: attrSize.id, value: 'L' },
    { attrId: attrMaterial.id, value: 'پنبه' },
  ]);
  await createVariant(product6.id, store2.id, 'آبی - سایز M', 2590000, 14, colors[3].id, [
    { attrId: attrSize.id, value: 'M' },
    { attrId: attrMaterial.id, value: 'پنبه' },
  ]);

  console.log('Created product variants and attribute values');

  // ==================== PRODUCT IMAGES (10) ====================
  const productIdsForImages = [product1.id, product1.id, product2.id, product3.id, product4.id, product4.id, product5.id, product6.id, product6.id, product2.id];
  for (let i = 0; i < 10; i++) {
    await prisma.productImage.create({
      data: {
        productId: productIdsForImages[i],
        url: images[i],
        alt: `تصویر محصول ${i + 1}`,
        useCase: ImageUseCase.PRODUCT,
        sortOrder: i,
        isMain: i % 3 === 0,
      },
    });
  }
  console.log('Created 10 product images');

  // ==================== REVIEWS (3 per product) ====================
  const reviewBodies = [
    'کیفیت عالی و ارسال سریع. کاملاً راضی هستم.',
    'محصول خوبیه ولی بسته‌بندی می‌تونست بهتر باشه.',
    'ارزش خرید داره. پیشنهاد می‌کنم.',
  ];

  for (const product of products) {
    for (let i = 0; i < 3; i++) {
      await prisma.review.create({
        data: {
          rating: 4 + (i % 2),
          title: `نظر خریدار ${i + 1}`,
          body: reviewBodies[i],
          isApproved: true,
          verifiedPurchase: true,
          userId: buyers[i].id,
          productId: product.id,
        },
      });
    }
  }
  console.log('Created reviews (3 per product)');

  // ==================== STORE REVIEWS (3 per store) ====================
  for (const store of [store1, store2]) {
    for (let i = 0; i < 3; i++) {
      await prisma.storeReview.create({
        data: {
          userId: buyers[i].id,
          storeId: store.id,
          rating: 4 + (i % 2),
          body: `تجربه خرید از این فروشگاه خوب بود. امتیاز ${4 + (i % 2)}`,
          productQuality: 4 + (i % 2),
          verifiedPurchase: true,
          status: StoreStatus.approved,
        },
      });
    }
  }
  console.log('Created store reviews');

  // ==================== QnA (2 per product) ====================
  for (const product of products) {
    const q1 = await prisma.qna.create({
      data: {
        content: 'آیا این محصول گارانتی معتبر دارد؟',
        role: UserRole.buyer,
        status: ReviewApproval.approved,
        userId: seller1.id,
        productId: product.id,
      },
    });
    await prisma.qna.create({
      data: {
        content: 'بله، گارانتی رسمی شرکت ارائه می‌شود.',
        role: UserRole.seller,
        status: ReviewApproval.approved,
        userId: product.createdByStoreId === store1.id ? seller1.id : seller2.id,
        productId: product.id,
        parentId: q1.id,
      },
    });
  }
  console.log('Created QnAs');

  // ==================== DISCOUNT CODES (one product variant linked per store) ====================
  const discount1 = await prisma.discountCode.create({
    data: {
      code: 'TEHRAN10',
      description: '۱۰ درصد تخفیف ویژه فروشگاه تهران',
      value: 10,
      type: DiscountType.percentage,
      status: StatusDiscount.STORE,
      minOrderAmount: 500000,
      usageLimit: 100,
      perUserLimit: 2,
      isActive: true,
      startsAt: new Date('2026-01-01'),
      endsAt: new Date('2026-12-31'),
      userId: seller1.id,
    },
  });
  await prisma.discountCodeStore.create({
    data: { discountCodeId: discount1.id, storeId: store1.id },
  });

  const discount2 = await prisma.discountCode.create({
    data: {
      code: 'ISFAHAN15',
      description: '۱۵ درصد تخفیف خانه و آشپزخانه',
      value: 15,
      type: DiscountType.percentage,
      status: StatusDiscount.STORE,
      minOrderAmount: 1000000,
      usageLimit: 50,
      perUserLimit: 1,
      isActive: true,
      startsAt: new Date('2026-01-01'),
      endsAt: new Date('2026-12-31'),
      userId: seller2.id,
    },
  });
  await prisma.discountCodeStore.create({
    data: { discountCodeId: discount2.id, storeId: store2.id },
  });

  // Link one variant of each store to a discount

  const offersStore1 = await prisma.offer.findMany({
    where: { storeId: store1.id },
    take: 1,
  });
  if (offersStore1[0]) {
    await prisma.offer.update({
      where: { id: offersStore1[0].id },
      data: { discountId: discount1.id },
    });
  }

  const offersStore2 = await prisma.offer.findMany({
    where: { storeId: store2.id },
    take: 1,
  });
  if (offersStore2[0]) {
    await prisma.offer.update({
      where: { id: offersStore2[0].id },
      data: { discountId: discount2.id },
    });
  }
  for (const product of products) {
    const offers = await prisma.offer.findMany({
      where: { productId: product.id, status: OfferStatus.active },
      select: { effectivePrice: true, quantity: true },
    });
    const minPrice = offers.length
      ? offers.reduce((min, o) => (o.effectivePrice.lt(min) ? o.effectivePrice : min), offers[0].effectivePrice)
      : null;
    const inStock = offers.some((o) => o.quantity > 0);

    await prisma.product.update({
      where: { id: product.id },
      data: {
        minPrice,
        inStock,
        offerCount: offers.length,
        // bestOfferId را می‌توانید بعداً با منطق Buy Box پر کنید
      },
    });
  }

  console.log('Created discount codes and linked to stores/variants');

  // ==================== SHIPPING METHODS (5) ====================
  const shippingMethods = await Promise.all([
    prisma.shippingMethod.create({ data: { name: 'پست ملی', isActive: true } }),
    prisma.shippingMethod.create({ data: { name: 'تیپاکس', isActive: true } }),
    prisma.shippingMethod.create({ data: { name: 'ارسال رایگان', isFreeMethod: true, isActive: true } }),
    prisma.shippingMethod.create({ data: { name: 'پیک موتوری', isActive: true } }),
    prisma.shippingMethod.create({ data: { name: 'باربری', isActive: true } }),
  ]);
  console.log('Created 5 shipping methods');

  // ==================== STORE SHIPPING METHODS (3 per store) ====================
  for (const store of [store1, store2]) {
    await prisma.storeShippingMethod.create({
      data: {
        storeId: store.id,
        shippingMethodId: shippingMethods[0].id,
        isActive: true,
        minDays: 2,
        maxDays: 5,
        defaultPrice: 45000,
        description: 'ارسال با پست ملی',
      },
    });
    await prisma.storeShippingMethod.create({
      data: {
        storeId: store.id,
        shippingMethodId: shippingMethods[1].id,
        isActive: true,
        minDays: 1,
        maxDays: 3,
        defaultPrice: 75000,
        description: 'ارسال سریع تیپاکس',
      },
    });
    await prisma.storeShippingMethod.create({
      data: {
        storeId: store.id,
        shippingMethodId: shippingMethods[2].id,
        isActive: true,
        minDays: 3,
        maxDays: 7,
        defaultPrice: 0,
        description: 'ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان',
      },
    });
  }
  console.log('Created store shipping methods (3 per store)');


  const PAGES = [
    {
      key: 'page.contact',
      group: 'pages',
      isPublic: true,
      value: {
        title: 'تماس با ما',
        description: 'ما همیشه آماده شنیدن نظرات، پیشنهادات و سوالات شما هستیم.',
        info: [
          { icon: 'Phone', title: 'تلفن', value: '۰۲۱-۴۱۰۰۲۰۰۰', sub: 'شنبه تا پنجشنبه ۹ صبح تا ۶ عصر' },
          { icon: 'Mail', title: 'ایمیل', value: 'support@bazarche.ir', sub: 'پاسخگویی در کمتر از ۲۴ ساعت' },
          { icon: 'MapPin', title: 'آدرس', value: 'تهران، خیابان ولیعصر، مرکز تجارت الکترونیک', sub: 'کد پستی: ۱۹۶۸۶۱۳۳۷۳' },
          { icon: 'Clock', title: 'ساعت کاری', value: '۹:۰۰ صبح تا ۱۸:۰۰', sub: 'شنبه تا پنجشنبه' },
        ],
      },
    },
    {
      key: 'page.about',
      group: 'pages',
      isPublic: true,
      value: {
        title: 'درباره بازارچه',
        description: 'بازارچه پلتفرمی مدرن برای خرید و فروش آنلاین در ایران است.',
        values: [
          { icon: 'Target', title: 'ماموریت ما', desc: 'ایجاد بستری امن، سریع و شفاف برای خرید و فروش آنلاین' },
          { icon: 'Shield', title: 'اعتماد و امنیت', desc: 'امنیت معاملات و اطلاعات کاربران اولویت اصلی ماست' },
          { icon: 'Zap', title: 'سرعت و کیفیت', desc: 'تجربه خریدی سریع و بدون مشکل را برای شما فراهم می‌کنیم' },
          { icon: 'Heart', title: 'رضایت مشتری', desc: 'رضایت شما هدف نهایی ماست' },
        ],
        stats: [
          { icon: 'Store', label: 'فروشنده فعال', value: '+۵۰۰' },
          { icon: 'Package', label: 'محصول', value: '+۱۰,۰۰۰' },
          { icon: 'Users', label: 'مشتری راضی', value: '+۵۰,۰۰۰' },
          { icon: 'Calendar', label: 'سال تجربه', value: '۳+' },
        ],
        team: [
          { name: 'علی رحیمی', role: 'مدیرعامل و بنیان‌گذار', avatar: 'AR' },
          { name: 'سارا محمدی', role: 'مدیر فنی', avatar: 'SM' },
          { name: 'رضا حسینی', role: 'مدیر محصول', avatar: 'RH' },
          { name: 'مریم احمدی', role: 'مدیر بازاریابی', avatar: 'MA' },
        ],
        vision: 'ما می‌خواهیم بازارچه به بزرگترین و معتبرترین پلتفرم تجارت الکترونیک ایران تبدیل شود.',
      },
    },
    {
      key: 'page.returns',
      group: 'pages',
      isPublic: true,
      value: {
        title: 'رویه بازگشت کالا',
        description: 'ما به کیفیت محصولات و رضایت شما متعهد هستیم.',
        conditions: [
          { icon: 'Clock', title: 'مهلت ۷ روزه', desc: 'شما تا ۷ روز پس از دریافت کالا فرصت دارید درخواست مرجوعی ثبت کنید.' },
          { icon: 'CheckCircle', title: 'کالا سالم و بازنشده', desc: 'کالا باید در بسته‌بندی اصلی و بدون آسیب فیزیکی باشد.' },
          { icon: 'Shield', title: 'دلیل موجه', desc: 'انصراف از خرید، کالای معیوب، مغایرت با توضیحات از دلایل قابل قبول هستند.' },
          { icon: 'AlertTriangle', title: 'موارد استثنا', desc: 'مواد غذایی، محصولات بهداشتی و کالاهای سفارشی مشمول مرجوعی نمی‌شوند.' },
        ],
        steps: [
          { title: 'ثبت درخواست', desc: 'وارد پنل کاربری خود شوید و روی گزینه "درخواست مرجوعی" کلیک کنید.' },
          { title: 'انتخاب دلیل', desc: 'دلیل مرجوعی را انتخاب کرده و توضیحات ارسال کنید.' },
          { title: 'بررسی توسط تیم پشتیبانی', desc: 'تیم پشتیبانی درخواست شما را بررسی می‌کند.' },
          { title: 'بازگشت کالا و تسویه', desc: 'مبلغ پرداختی به کیف پول یا حساب بانکی شما بازگردانده می‌شود.' },
        ],
        notice: 'بازگشت وجه بسته به روش پرداخت اولیه شما انجام می‌شود. زمان تسویه معمولاً ۲۴ تا ۷۲ ساعت کاری است.',
      },
    },
    {
      key: 'page.guide',
      group: 'pages',
      isPublic: true,
      value: {
        title: 'راهنمای خرید',
        description: 'با مطالعه این راهنما، یک خرید امن و لذت‌بخش را در بازارچه تجربه کنید.',
        steps: [
          { icon: 'Search', title: 'جستجو و انتخاب محصول', desc: 'محصول مورد نظر خود را از طریق جستجو یا دسته‌بندی‌ها پیدا کنید.' },
          { icon: 'ShoppingCart', title: 'افزودن به سبد خرید', desc: 'پس از انتخاب محصول، تعداد مورد نظر را وارد کرده و به سبد خرید اضافه کنید.' },
          { icon: 'CreditCard', title: 'تسویه حساب', desc: 'آدرس تحویل را وارد و روش پرداخت را انتخاب کنید.' },
          { icon: 'Package', title: 'تأیید و بسته‌بندی', desc: 'فروشنده سفارش شما را آماده ارسال می‌کند.' },
          { icon: 'Truck', title: 'ارسال و تحویل', desc: 'سفارش با پست یا پیک ارسال می‌شود.' },
          { icon: 'Star', title: 'بررسی و امتیازدهی', desc: 'پس از دریافت کالا، نظر و امتیاز خود را ثبت کنید.' },
        ],
        tips: [
          { title: 'قبل از خرید، مشخصات را دقیق بخوانید', desc: 'توضیحات محصول، سایز، رنگ و سایر مشخصات را بررسی کنید.' },
          { title: 'نظرات خریداران قبلی را بخوانید', desc: 'تجربه دیگران به شما در تصمیم‌گیری کمک می‌کند.' },
          { title: 'از فروشندگان معتبر خرید کنید', desc: 'فروشندگانی که نشان تأیید شده دارند، قابل اعتمادترند.' },
          { title: 'فاکتور خرید را نگه دارید', desc: 'در صورت نیاز به مرجوعی، فاکتور ضروری است.' },
        ],
      },
    },
    {
      key: 'page.terms',
      group: 'pages',
      isPublic: true,
      value: {
        title: 'قوانین و مقررات',
        description: 'لطفاً قبل از استفاده از خدمات بازارچه، قوانین زیر را مطالعه فرمایید.',
        sections: [
          { icon: 'UserCheck', title: '۱. شرایط عضویت', text: 'ثبت‌نام در بازارچه به منزله پذیرش قوانین است.' },
          { icon: 'Shield', title: '۲. حریم خصوصی', text: 'بازارچه متعهد به محافظت از اطلاعات شخصی کاربران است.' },
          { icon: 'Scale', title: '۳. قوانین فروشندگان', text: 'فروشندگان موظف به ارائه اطلاعات دقیق محصول هستند.' },
          { icon: 'Ban', title: '۴. کالاهای ممنوعه', text: 'فروش کالاهای غیرمجاز و قاچاق ممنوع است.' },
          { icon: 'Copyright', title: '۵. حقوق مالکیت معنوی', text: 'تمامی محتوای سایت تحت حمایت قوانین مالکیت معنوی است.' },
          { icon: 'ScrollText', title: '۶. تغییرات قوانین', text: 'بازارچه حق بروزرسانی قوانین را دارد.' },
        ],
        lastUpdated: 'فروردین ۱۴۰۴',
        contactEmail: 'support@bazarche.ir',
      },
    },
    {
      key: 'page.faq',
      group: 'pages',
      isPublic: true,
      value: {
        title: 'سوالات متداول',
        description: 'پاسخ سوالات پرتکرار شما در این صفحه جمع‌آوری شده است',
        faqs: [
          { q: 'چگونه در بازارچه ثبت‌نام کنم؟', a: 'برای ثبت‌نام، روی دکمه "ورود / ثبت‌نام" کلیک کنید.', cat: 'ثبت‌نام' },
          { q: 'چگونه فروشنده شوم؟', a: 'در صفحه ثبت‌نام گزینه "ثبت‌نام فروشنده" را انتخاب کنید.', cat: 'فروشندگی' },
          { q: 'هزینه فروش در بازارچه چقدر است؟', a: 'ثبت‌نام رایگان است و فقط درصد کمیسیون از هر فروش دریافت می‌شود.', cat: 'فروشندگی' },
          { q: 'روش‌های پرداخت چیست؟', a: 'کارت‌های بانکی، کیف پول و پرداخت در محل.', cat: 'پرداخت' },
          { q: 'مدت زمان ارسال چقدر است؟', a: 'تهران ۱-۲ روز و شهرستان‌ها ۳-۵ روز کاری.', cat: 'ارسال' },
          { q: 'چگونه سفارش خود را پیگیری کنم؟', a: 'با کد رهگیری از صفحه "پیگیری سفارش".', cat: 'سفارشات' },
          { q: 'آیا می‌توانم سفارش را مرجوع کنم؟', a: 'تا ۷ روز پس از دریافت کالا امکان مرجوعی وجود دارد.', cat: 'سفارشات' },
          { q: 'چگونه از فروشنده شکایت کنم؟', a: 'از بخش "گزارش تخلف" در فوتر سایت.', cat: 'پشتیبانی' },
          { q: 'آیا اطلاعات من امن است؟', a: 'بله، تمام ارتباطات با SSL رمزنگاری می‌شود.', cat: 'امنیت' },
          { q: 'ساعت کاری پشتیبانی چیست؟', a: 'شنبه تا پنجشنبه ۹ صبح تا ۹ شب.', cat: 'پشتیبانی' },
        ],
      },
    }, {
      key: 'footer.brand',
      group: 'footer',
      isPublic: true,
      value: {
        icon: 'Store',
        name: 'بازارچه',
        tagline: 'خرید مطمئن، سریع و آسان',
        description:
          'بازار آنلاین خرید و فروش کالا با هزاران محصول از بهترین فروشندگان. تجربه یک خرید حرفه‌ای، سریع و مطمئن.',
        href: '/',
      } as Prisma.InputJsonValue,
    }, {
      key: 'footer.contact',
      group: 'footer',
      isPublic: true,
      value: {
        address: 'تهران، خیابان ولیعصر، مرکز تجارت الکترونیک',
        phone: '۰۲۱-۴۱۰۰۲۰۰۰',
        email: 'support@bazarche.ir',
      } as Prisma.InputJsonValue,
    }, {
      key: 'footer.social',
      group: 'footer',
      isPublic: true,
      value: {
        items: [
          { icon: 'Instagram', label: 'اینستاگرام', href: 'https://instagram.com/bazarche', color: 'instagram' },
          { icon: 'Twitter', label: 'توییتر (X)', href: 'https://x.com/bazarche', color: 'twitter' },
          { icon: 'Linkedin', label: 'لینکدین', href: 'https://linkedin.com/company/bazarche', color: 'linkedin' },
          { icon: 'Send', label: 'تلگرام', href: 'https://t.me/bazarche', color: 'telegram' },
        ],
      } as Prisma.InputJsonValue,
    }, {
      key: 'footer.sections',
      group: 'footer',
      isPublic: true,
      value: {
        items: [
          {
            title: 'خدمات مشتریان',
            links: [
              { label: 'سوالات متداول', href: '/faq' },
              { label: 'راهنمای خرید', href: '/guide' },
              { label: 'رویه بازگشت کالا', href: '/returns' },
              { label: 'گزارش تخلف', href: '/report' },
            ],
          },
          {
            title: 'بازارچه',
            links: [
              { label: 'درباره ما', href: '/about' },
              { label: 'تماس با ما', href: '/contact' },
              { label: 'قوانین و مقررات', href: '/terms' },
              { label: 'فروشنده شوید', href: '/register/store' },
            ],
          },
          {
            title: 'محصولات',
            links: [
              { label: 'همه محصولات', href: '/products' },
              { label: 'تخفیف‌ها', href: '/products?discount=1' },
              { label: 'جدیدترین‌ها', href: '/products?sort=newest' },
              { label: 'پرفروش‌ترین‌ها', href: '/products?sort=best-seller' },
            ],
          },
        ],
      } as Prisma.InputJsonValue,
    },
    {
      key: 'footer.trust',
      group: 'footer',
      isPublic: true,
      value: {
        items: [
          { icon: 'Shield', label: 'پرداخت امن', desc: 'درگاه امن شاپرک', color: 'emerald' },
          { icon: 'Truck', label: 'ارسال سریع', desc: 'تحویل زیر ۴۸ ساعت', color: 'cyan' },
          { icon: 'RefreshCw', label: 'ضمانت بازگشت', desc: 'تا ۷ روز مهلت بازگشت', color: 'violet' },
          { icon: 'Headphones', label: 'پشتیبانی ۲۴/۷', desc: 'پاسخگویی شبانه‌روزی', color: 'amber' },
        ],
      } as Prisma.InputJsonValue,
    },
    {
      key: 'footer.bottom',
      group: 'footer',
      isPublic: true,
      value: {
        copyright: 'تمامی حقوق محفوظ است',
        links: [
          { label: 'قوانین', href: '/terms' },
          { label: 'حریم خصوصی', href: '/privacy' },
          { label: 'تماس', href: '/contact' },
        ],
      } as Prisma.InputJsonValue,
    },
    {
      key: 'footer.seo',
      group: 'footer',
      isPublic: true,
      value: {
        title: 'بازارچه | بازار آنلاین خرید و فروش کالا',
        description:
          'بازارچه، بازار آنلاین خرید و فروش کالا با هزاران محصول از بهترین فروشندگان. خرید مطمئن، سریع و آسان با ضمانت اصالت کالا.',
        keywords: 'بازارچه، خرید آنلاین، فروشگاه اینترنتی، خرید مطمئن، فروشندگان معتبر',
      } as Prisma.InputJsonValue,
    },
  ];

  for (const page of PAGES) {
    await prisma.siteSetting.upsert({
      where: { key: page.key },
      update: { group: page.group, value: page.value, isPublic: page.isPublic },
      create: page,
    });
    console.log(`✅ Seeded: ${page.key}`);
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });