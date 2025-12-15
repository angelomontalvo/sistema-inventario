//pedido.component.ts
import { Component, OnInit } from '@angular/core';
import { PedidoService, Pedido } from '../shared/pedido.service';
import { ClienteService, Cliente } from '../shared/cliente.service';
import { ProductService, Producto } from '../shared/product.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedido.component.html',
  styleUrls: ['./pedido.component.css']
})
export class PedidosComponent implements OnInit {
  pedidos: Pedido[] = [];
  clientes: Cliente[] = [];
  productos: Producto[] = [];
  
  nuevoPedido: Pedido = {
    cliente: { id: 0 },
    producto: { id: 0 },
    cantidad: 1
  };

  guardando = false;
  cargando = true;
  advertencia = '';
  mensaje: string = '';
  colorMensaje: 'success' | 'danger' = 'success';
  
  constructor(
    private pedidoService: PedidoService,
    private clienteService: ClienteService,
    private productoService: ProductService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarTodo();
    this.cargarPedidos();
  }

  cargarTodo(): void {
    this.cargando = true;

    this.clienteService.getClientes().subscribe((clientes) => {
      this.clientes = clientes;

      this.productoService.getProductos().subscribe((productos) => {
        this.productos = productos;

        this.pedidoService.getPedidos().subscribe((pedidos) => {
          this.pedidos = pedidos;
          this.cargando = false;
          this.cdRef.detectChanges();
        });
      });
    });
  }

  agregarPedido(): void {
    if (this.guardando) return;

    // Validación personalizada para IDs no seleccionados
    if (!this.nuevoPedido.cliente.id || !this.nuevoPedido.producto.id) {
      this.advertencia = 'Por favor, selecciona un cliente y un producto antes de continuar.';
      return;
    }

    this.guardando = true;
    this.advertencia = ''; // Limpia la advertencia si todo está bien

    this.pedidoService.agregarPedido(this.nuevoPedido).subscribe(() => {
      this.nuevoPedido = {
        cliente: { id: 0 },
        producto: { id: 0 },
        cantidad: 1
      };
      this.cargarTodo();
      this.guardando = false;
    }, () => this.guardando = false);
  }

  eliminarPedido(id: number): void {
    this.pedidoService.eliminarPedido(id).subscribe({
      next: () => {
        this.mensaje = 'Pedido eliminado correctamente.';
        this.colorMensaje = 'success';

        setTimeout(() => {
          this.mensaje = '';
          this.cdRef.detectChanges();
        }, 4000);

        this.cargarTodo();
      },
      error: (err) => {
        const errorMsg = err.error?.error || 'No se puede eliminar el pedido.';
        this.mensaje = errorMsg;
        this.colorMensaje = 'danger';

        setTimeout(() => {
          this.mensaje = '';
          this.cdRef.detectChanges();
        }, 4000);
      }
    });
  }

  marcarComoEntregado(pedido: Pedido) {
    this.pedidoService.marcarComoEntregado(pedido.id!).subscribe({
      next: (res: any) => {
        pedido.estado = res.estado; // usa lo que venga del backend
        this.cdRef.detectChanges();
      },
      error: (err) => {
        console.error('Error al marcar como entregado:', err);
      }
    });
  }

  cancelarPedido(pedido: Pedido) {
    this.pedidoService.cancelarPedido(pedido.id!).subscribe({
      next: (res: any) => {
        pedido.estado = res.estado;
        this.cdRef.detectChanges();
      },
      error: (err) => {
        console.error('Error al cancelar pedido:', err);
      }
    });
  }

  cargarPedidos(): void {
  this.pedidoService.getPedidos().subscribe(data => {
    this.pedidos = data;
  });
  }
}



