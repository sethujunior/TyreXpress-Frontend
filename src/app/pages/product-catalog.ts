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
}

export const PRODUCTS: Product[] = [
  {
    id: 'bridgestone-potenza-sport',
    category: 'TYRE',
    brand: 'BRIDGESTONE',
    name: 'Potenza Sport Performance Tyre',
    size: '225/45 R17',
    stock: 'In stock · 24',
    price: 'R 2 199,00',
    image: '/assets/images/tyres/t3.webp',
    imageWidth: 241,
    imageHeight: 300,
  },
  {
    id: 'michelin-primacy-4-plus',
    category: 'TYRE',
    brand: 'MICHELIN',
    name: 'Primacy 4+ Touring Tyre',
    size: '205/55 R16',
    stock: 'In stock · 40',
    price: 'R 1 749,00',
    image: '/assets/images/tyres/t1.webp',
    imageWidth: 193,
    imageHeight: 257,
  },
  {
    id: 'goodyear-wrangler-at-adventure',
    category: 'TYRE',
    brand: 'GOODYEAR',
    name: 'Wrangler AT Adventure Tyre',
    size: '265/65 R17',
    stock: 'In stock · 12',
    price: 'R 3 099,00',
    image: '/assets/images/tyres/t2.webp',
    imageWidth: 241,
    imageHeight: 300,
  },
  {
    id: 'road-touring-tyre',
    category: 'TYRE',
    brand: 'ROAD SERIES',
    name: 'Road Touring Tyre',
    size: 'Contact for sizing',
    stock: 'Available',
    price: 'Contact for price',
    image: '/assets/images/tyres/t4.webp',
    imageWidth: 300,
    imageHeight: 300,
  },
  {
    id: 'sport-touring-tyre',
    category: 'TYRE',
    brand: 'SPORT SERIES',
    name: 'Sport Touring Tyre',
    size: 'Contact for sizing',
    stock: 'Available',
    price: 'Contact for price',
    image: '/assets/images/tyres/t5.webp',
    imageWidth: 193,
    imageHeight: 193,
  },
  {
    id: 'bbs-ci-r-matte-black',
    category: 'RIM',
    brand: 'BBS',
    name: 'CI-R Matte Black Alloy Rim',
    size: '18" × 8.5J',
    stock: 'In stock · 16',
    price: 'R 4 999,00',
    image: '/assets/images/rim/R1.jpg',
    imageWidth: 225,
    imageHeight: 225,
  },
  {
    id: 'silver-six-spoke-alloy-rim',
    category: 'RIM',
    brand: 'ALLOY RIM',
    name: 'Silver Six-Spoke Alloy Rim',
    size: 'Contact for sizing',
    stock: 'Available',
    price: 'Contact for price',
    image: '/assets/images/rim/R2.jpg',
    imageWidth: 387,
    imageHeight: 516,
  },
  {
    id: 'enkei-rpf1-silver',
    category: 'RIM',
    brand: 'ENKEI',
    name: 'RPF1 Silver Lightweight Rim',
    size: '17" × 8.0J',
    stock: 'In stock · 22',
    price: 'R 5 499,00',
    image: '/assets/images/rim/R3.jpg',
    imageWidth: 446,
    imageHeight: 448,
  },
  {
    id: 'oz-superturismo-gloss-black',
    category: 'RIM',
    brand: 'OZ RACING',
    name: 'Superturismo Gloss Black Rim',
    size: '19" × 9.0J',
    stock: 'In stock · 8 left',
    price: 'R 6 299,00',
    image: '/assets/images/rim/R4.jpg',
    imageWidth: 447,
    imageHeight: 447,
  },
  {
    id: 'machined-black-alloy-rim',
    category: 'RIM',
    brand: 'ALLOY RIM',
    name: 'Machined Black-Spoke Alloy Rim',
    size: 'Contact for sizing',
    stock: 'Available',
    price: 'Contact for price',
    image: '/assets/images/rim/R5.jpg',
    imageWidth: 449,
    imageHeight: 445,
  },
];

export const TYRES = PRODUCTS.filter((product) => product.category === 'TYRE');
export const RIMS = PRODUCTS.filter((product) => product.category === 'RIM');