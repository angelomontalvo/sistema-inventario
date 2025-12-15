//components/clientes

//clientes.ts
import { Component, OnInit } from '@angular/core';
import { ClienteService, Cliente } from '../shared/cliente.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrls: ['./clientes.css']
})
export class clientes implements OnInit {
  clientes: Cliente[] = [];
  clienteNuevo: Cliente = this.resetCliente();
  modoEdicion = false;
  idEditando: number | null = null;
  mostrarModal = false;
  idParaEliminar: number | null = null;
  guardando = false;
  advertencia = '';
  mensaje: string = '';
  colorMensaje: 'success' | 'danger' = 'success';


  constructor(private clienteService: ClienteService, private cdRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.clienteService.getClientes().subscribe(data => {
      this.clientes = data;
      this.cdRef.detectChanges(); // 💡 Forzar actualización del DOM
    });
  }

  agregarCliente(): void {
    if (this.guardando) return;

    const c = this.clienteNuevo;

    // Validación manual de campos requeridos
    if (
      !c.nombre || !c.email || !c.telefono || !c.direccion ||
      !c.tipo || c.compras == null || c.pedidos == null
    ) {
      this.advertencia = 'Por favor, completa todos los campos antes de guardar.';
      return;
    }

    this.guardando = true;
    this.advertencia = '';

    this.clienteService.agregarCliente(this.clienteNuevo).subscribe(() => {
      this.cargarClientes();
      this.clienteNuevo = this.resetCliente();
      this.guardando = false;
    }, () => this.guardando = false);
  }

  editarCliente(cliente: Cliente): void {
    this.modoEdicion = true;
    this.idEditando = cliente.id!;
    this.clienteNuevo = { ...cliente };
  }

  actualizarCliente(): void {
    if (this.guardando || this.idEditando === null) return;

    const c = this.clienteNuevo;
    if (
      !c.nombre || !c.email || !c.telefono || !c.direccion ||
      !c.tipo || c.compras == null || c.pedidos == null
    ) {
      this.advertencia = 'Por favor, completa todos los campos antes de actualizar.';
      return;
    }

    this.guardando = true;
    this.advertencia = '';

    this.clienteService.actualizarCliente(this.idEditando, c).subscribe(() => {
      this.cargarClientes();
      this.cancelarEdicion();
      this.guardando = false;
    }, () => this.guardando = false);
  }

  eliminarCliente(id: number): void {
    this.clienteService.eliminarCliente(id).subscribe(() => {
      this.cargarClientes();
    });
  }

  cancelarEdicion(): void {
    this.modoEdicion = false;
    this.idEditando = null;
    this.clienteNuevo = this.resetCliente();
  }

  mostrarConfirmacion(id: number | undefined): void {
    if (id !== undefined) {
      this.idParaEliminar = id;
      this.mostrarModal = true;
    }
  }

  cancelarEliminacion(): void {
    this.mostrarModal = false;
    this.idParaEliminar = null;
  }

  confirmarEliminacion(): void {
    if (this.idParaEliminar !== null) {
      this.clienteService.eliminarCliente(this.idParaEliminar).subscribe({
        next: () => {
          this.mensaje = 'Cliente eliminado correctamente.';
          this.colorMensaje = 'success';
          this.cancelarEliminacion(); // ✅ Cierra modal automáticamente

          setTimeout(() => {
            this.mensaje = '';
            this.cdRef.detectChanges();
          }, 4000);

          this.cargarClientes();
        },
        error: (err) => {
          const errorMsg = err.error?.error || 'No se puede eliminar el cliente porque está en uso en pedidos.';
          this.mensaje = errorMsg;
          this.colorMensaje = 'danger';
          this.cancelarEliminacion(); // ✅ También cierra en error

          setTimeout(() => {
            this.mensaje = '';
            this.cdRef.detectChanges();
          }, 4000);
        }
      });
    }
  }

  resetCliente(): Cliente {
    return {
      nombre: '',
      email: '',
      telefono: '',
      direccion: '',
      tipo: '',
      compras: 0,
      pedidos: 0
    };
  }
}
