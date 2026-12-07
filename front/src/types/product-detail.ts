export interface ProductStoreLite { id: string; name: string; slug: string; isVerified: boolean }

export interface ProductOffer {
  id: string;
  price: string;            // Decimal به‌صورت string
  effectivePrice: string;
  quantity: number;
  discount: { endsAt: string } | null;
  store: ProductStoreLite;
}

export interface ProductVariantV2 {
  id: string;
  name: string;
  image: string | null;
  colorId: string | null;
  color: { hexCode: string; name: string } | null;
  attributes: { value: string; attribute: { key: string; label: string } }[];
  offers: ProductOffer[];   // فقط active + موجود + فروشگاه فعال؛ مرتب بر اساس effectivePrice
}

export interface ProductDetailV2 {
  id: string; slug: string; title: string; description: string;
  condition: 'new' | 'used';
  isFeatured: boolean;
  rating: number; reviewCount: number; saleCount: number; viewCount: number;
  minPrice: string | null; originalPrice: string | null; discountPercent: string | null;
  inStock: boolean; offerCount: number;
  brand: { name: string; slug: string } | null;
  images: { alt: string | null; url: string; sortOrder: number }[];
  reviews: { body: string; rating: number; createdAt: string; user: { id: string; firstName: string | null; lastName: string | null } }[];
  category: { id: string; name: string; slug: string };
  variants: ProductVariantV2[];
  breadcrumbs: { id: string; name: string; slug: string }[];
}