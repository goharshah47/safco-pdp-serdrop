export interface TieredPrice {
  minQty: number;
  price: number;
}

export interface ProductVariant {
  itemNumber: string;
  name: string;
  mfrNumber: string;
  size: string;
  description: string;
  stockStatus: 'In stock' | 'Low stock' | 'Out of stock';
  hasPriceDrop: boolean;
  tieredPricing: TieredPrice[];
}

export interface ProductReview {
  id: string;
  reviewer: string;
  isVerified: boolean;
  date: string;
  rating: number;
  title: string;
  body: string;
  helpfulCount: number;
  userVoted?: 'yes' | 'no';
}

export interface CrossSellProduct {
  id: string;
  brand: string;
  title: string;
  minPrice: number;
  image: string;
  category: string;
}
