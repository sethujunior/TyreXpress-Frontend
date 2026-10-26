import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, Observable } from 'rxjs';
import { Product } from '../pages/product-catalog';
import { productImageSrc } from '../shared/product-image';

interface DatabaseProduct {
  productID: number;
  name: string;
  brand: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
}

interface DatabaseTyre extends DatabaseProduct {
  size: string;
  season: string;
  loadIndex: string;
  speedRating: string;
  runFlat: boolean;
}

interface DatabaseRim extends DatabaseProduct {
  diameter: number;
  width: number;
  boltPattern: string;
  offset: number;
  material: string;
  color: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080';

  getAllProducts(): Observable<Product[]> {
    return forkJoin({
      tyres: this.http.get<DatabaseTyre[]>(`${this.apiUrl}/tyres/getAll`),
      rims: this.http.get<DatabaseRim[]>(`${this.apiUrl}/rims/getAll`),
    }).pipe(
      map(({ tyres, rims }) => [
        ...tyres.map((tyre) => this.mapTyre(tyre)),
        ...rims.map((rim) => this.mapRim(rim)),
      ]),
    );
  }

  private formatPrice(price: number): string {
    return (
      'R ' +
      price.toLocaleString('en-ZA', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  private mapTyre(tyre: DatabaseTyre): Product {
    return {
      id: String(tyre.productID),
      category: 'TYRE',
      brand: tyre.brand,
      name: tyre.name,
      size: tyre.size,
      stock: tyre.stock > 0 ? `In stock · ${tyre.stock}` : 'Out of stock',
      price: this.formatPrice(tyre.price),
      imageUrl: tyre.imageUrl ?? null,
      image: productImageSrc(tyre.imageUrl),
      imageWidth: 300,
      imageHeight: 300,
      description: `${tyre.brand} ${tyre.name}. Season: ${tyre.season}. Load index: ${tyre.loadIndex}. Speed rating: ${tyre.speedRating}.`,
      keyFeatures: [
        `Size: ${tyre.size}`,
        `Season: ${tyre.season}`,
        `Run Flat: ${tyre.runFlat ? 'Yes' : 'No'}`,
      ],
    };
  }

  private mapRim(rim: DatabaseRim): Product {
    return {
      id: String(rim.productID),
      category: 'RIM',
      brand: rim.brand,
      name: rim.name,
      size: `${rim.diameter}" × ${rim.width}J`,
      stock: rim.stock > 0 ? `In stock · ${rim.stock}` : 'Out of stock',
      price: this.formatPrice(rim.price),
      imageUrl: rim.imageUrl ?? null,
      image: productImageSrc(rim.imageUrl),
      imageWidth: 300,
      imageHeight: 300,
      description: `${rim.brand} ${rim.name}. ${rim.material} rim in ${rim.color}.`,
      keyFeatures: [
        `Diameter: ${rim.diameter}"`,
        `Width: ${rim.width}J`,
        `Bolt Pattern: ${rim.boltPattern}`,
        `Offset: ${rim.offset}`,
      ],
    };
  }
}
