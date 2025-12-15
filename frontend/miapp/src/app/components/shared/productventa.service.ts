//productventa.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductoVenta {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductVentaService {
  private apiUrl = 'http://localhost:8080/producto_venta';

  constructor(private http: HttpClient) {}

  getProductosVenta(): Observable<ProductoVenta[]> {
    return this.http.get<ProductoVenta[]>(this.apiUrl);
  }
}

