import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductCategory, PRODUCTS } from '../product-catalog';

@Component({
  selector: 'app-products',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  readonly category = inject(ActivatedRoute).snapshot.data['category'] as ProductCategory | undefined;
  readonly heading = this.category === 'RIM' ? 'Rims' : this.category === 'TYRE' ? 'Tyres' : 'Products';
  readonly products = this.category
    ? PRODUCTS.filter((product) => product.category === this.category)
    : PRODUCTS;
}
