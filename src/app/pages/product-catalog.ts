export type ProductCategory = 'TYRE' | 'RIM';

export interface Product {
  id: string;
  category: ProductCategory;
  brand: string;
  name: string;
  size: string;
  stock: string;
  price: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  description: string;
  keyFeatures: string[];
}
