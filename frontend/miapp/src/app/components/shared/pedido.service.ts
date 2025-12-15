import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pedido {
  id?: number;
  cliente: {
    id: number;
    nombre?: string;
    email?: string;
    telefono?: string;
    direccion?: string;
    tipo?: string;
    compras?: number;
    pedidos?: number;
  };
  producto: {
    id: number;
    nombre?: string;
    descripcion?: string;
    precio?: number;
    stock?: number;
    marca?: string;
  };
  cantidad: number;
  estado?: string;
  fecha?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private apiUrl = 'http://localhost:8080/pedidos';

  constructor(private http: HttpClient) {}

  getPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(this.apiUrl);
  }

  agregarPedido(pedido: Pedido): Observable<Pedido> {
    return this.http.post<Pedido>(this.apiUrl, pedido);
  }

  eliminarPedido(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  marcarComoEntregado(id: number): Observable<Pedido> {
    return this.http.put<Pedido>(`${this.apiUrl}/${id}/entregar`, {});
  }

  cancelarPedido(id: number): Observable<Pedido> {
    return this.http.put<Pedido>(`${this.apiUrl}/${id}/cancelar`, {});
  }
}
