//payment.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Transaccion {
  id?: number;
  tipo: 'ingreso' | 'egreso';
  descripcion: string;
  monto: number;
  fecha: string;
}
export interface VentaPedido {
  fecha: string;
  total: number;
}

@Injectable({
  providedIn: 'root'
})

export class PaymentService {
  private apiUrl = 'http://localhost:8080/transacciones';
  private pedidosUrl = 'http://localhost:8080/pedidos';

  constructor(private http: HttpClient) {}

  obtenerTransacciones(): Observable<Transaccion[]> {
    return this.http.get<Transaccion[]>(this.apiUrl);
  }

  agregarTransaccion(transaccion: Transaccion): Observable<Transaccion> {
    return this.http.post<Transaccion>(this.apiUrl, transaccion);
  }

  eliminarTransaccion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
  obtenerVentasPorFecha(): Observable<VentaPedido[]> {
    return this.http.get<VentaPedido[]>(`${this.pedidosUrl}/ventas-por-dia`);
  }
}