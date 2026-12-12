export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName?: string;
  shortDescription: string;
  description: string;
  priceInr: number;
  stock: number;
  isSampleData: boolean;
  featured: boolean;
  images: string[];
  specs: ProductSpec[];
  inTheBox: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Workshop {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  skills: string[];
  duration: string;
  ageGroup: string;
  bannerUrl: string | null;
  isFeatured: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  eventCategory: string;
  imageUrl: string | null;
  isPlaceholder: boolean;
  sortOrder: number;
  createdAt: string;
}

export type PaymentMethod = "razorpay_upi" | "cod";
export type PaymentStatus =
  | "pending_gateway"
  | "awaiting_verification"
  | "paid"
  | "cod_pending"
  | "failed";
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  priceInr: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  razorpaySignature: string | null;
  items: OrderItem[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryType = "contact" | "workshop";
export type EnquiryStatus = "new" | "contacted" | "archived";

export interface Enquiry {
  id: string;
  type: EnquiryType;
  institutionName: string;
  contactPerson: string;
  email: string;
  phone: string;
  workshopInterest: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface AchievementsConfig {
  studentsTaught: number;
  studentsLabel: string;
  workshopsConducted: number;
  workshopsLabel: string;
  handsOnPercent: number;
  handsOnLabel: string;
}

export interface HomepageContentConfig {
  heroHeadline: string;
  heroSubheadline: string;
  introHeading: string;
  introBody: string;
  workshopHeading: string;
  workshopBody: string;
  finalCtaHeadline: string;
}

export interface ContactConfig {
  emailPlaceholder: string;
  phonePlaceholder: string;
  whatsappUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  locationNote: string;
  isPlaceholder: boolean;
}

export interface StoreConfig {
  codEnabled: boolean;
  flatShippingInr: number;
  freeShippingThresholdInr: number;
  upiIdPlaceholder?: string;
}

export interface SiteSettingsBundle {
  achievements: AchievementsConfig;
  homepage: HomepageContentConfig;
  contact: ContactConfig;
  store: StoreConfig;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  priceInr: number;
  quantity: number;
  stock: number;
  image: string;
  categoryName?: string;
}
