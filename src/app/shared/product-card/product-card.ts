import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../pages/product-catalog';
import { productImageSrc } from '../product-image';

@Component({
  selector: 'app-product-card',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly showDetails = input(true);
  readonly added = input(false);
  readonly addToCart = output<Product>();

  imageSrc(imageUrl: string | null): string {
    return productImageSrc(imageUrl);
  }

  onImageError(event: Event): void {
    const image = event.currentTarget;
    if (image instanceof HTMLImageElement && !image.src.endsWith('/product-placeholder.svg')) {
      image.src = '/assets/images/product-placeholder.svg';
    }
  }
}
