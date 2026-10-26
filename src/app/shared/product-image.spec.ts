import { productImageSrc } from './product-image';

describe('productImageSrc', () => {
  it('returns a root-relative encoded path for asset paths', () => {
    expect(productImageSrc('assets/images/tyres/Screenshot 2026.webp')).toBe(
      '/assets/images/tyres/Screenshot%202026.webp',
    );
  });

  it('keeps root-relative and absolute image URLs usable', () => {
    expect(productImageSrc('/assets/images/tyres/t1.webp')).toBe(
      '/assets/images/tyres/t1.webp',
    );
    expect(productImageSrc('https://example.com/tyres/Screenshot 2026.webp')).toBe(
      'https://example.com/tyres/Screenshot%202026.webp',
    );
  });

  it('uses the placeholder only for missing image URLs', () => {
    expect(productImageSrc(null)).toBe('/assets/images/product-placeholder.svg');
    expect(productImageSrc('  ')).toBe('/assets/images/product-placeholder.svg');
  });
});
