export type Locale = "fa" | "en";

export type CategorySlug =
  | "core-performance"
  | "desk-setup"
  | "comfort-ergonomics"
  | "bundles";

export interface Review {
  name: string;
  role: string;
  rating: number;
  title: string;
  body: string;
}

export interface SpecGroup {
  group: string;
  rows: [string, string][];
}

/** The translated half of a product, stored as JSON in the database. */
export interface ProductCopy {
  name: string;
  kind: string;
  tagline: string;
  blurb: string;
  badge?: string;
  description: string[];
  highlights: string[];
  specs: SpecGroup[];
  inTheBox: string[];
  variantLabel?: string;
}

export interface StoreSettings {
  freeShippingThreshold: number;
  shippingFee: number;
  announcementFa: string;
  announcementEn: string;
  supportEmail: string;
  supportPhone: string;
  storeOpen: boolean;
}

export interface Product {
  slug: string;
  name: string;
  kind: string;
  category: CategorySlug;
  /** Price in Iranian toman. */
  price: number;
  compareAt?: number;
  tagline: string;
  blurb: string;
  badge?: string;
  images: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  featured?: boolean;
  description: string[];
  highlights: string[];
  specs: SpecGroup[];
  inTheBox: string[];
  variantLabel?: string;
  variants?: string[];
  tags: string[];
  pairsWith: string[];
  reviews: Review[];
}

export interface Category {
  slug: CategorySlug;
  name: string;
  number: string;
  description: string;
  image: string;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}
