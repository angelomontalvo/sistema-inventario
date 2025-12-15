//components/inventory

//inventory.component.ts
import { Component, OnInit } from '@angular/core';
import { ProductService, Producto } from '../shared/product.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.css']
})
export class InventoryComponent implements OnInit {
  productos: Producto[] = [];
  guardando = false;
  productoNuevo: Producto = this.resetProducto();
  modoEdicion: boolean = false;
  idEditando: number | null = null;
  mostrarModal = false;
  idParaEliminar: number | null = null;
  imagenSeleccionada: File | null = null;
  mensaje: string = '';
  colorMensaje: 'success' | 'danger' = 'success';

  constructor(
    private productService: ProductService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
  }
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.imagenSeleccionada = input.files[0];
    }
  }

  cargarProductos(): void {
    this.productService.getProductos().subscribe(data => {
      this.productos = data;
      this.cdRef.detectChanges(); // 🔁 Forzar actualización del DOM
    });
  }

  agregarProducto(): void {
    if (this.guardando) return;

    this.guardando = true;

    if (this.imagenSeleccionada) {
      const formData = new FormData();
      formData.append('nombre', this.productoNuevo.nombre);
      formData.append('descripcion', this.productoNuevo.descripcion);
      formData.append('precio', this.productoNuevo.precio.toString());
      formData.append('stock', this.productoNuevo.stock.toString());
      formData.append('marca', this.productoNuevo.marca);
      formData.append('imagen', this.imagenSeleccionada);

      this.productService.agregarProductoConImagen(formData).subscribe({
        next: (resp) => {
          console.log('Producto con imagen agregado:', resp);
          this.cargarProductos();
          this.productoNuevo = this.resetProducto();
          this.imagenSeleccionada = null;
          this.guardando = false;
        },
        error: (err) => {
          console.error('Error al agregar producto con imagen:', err);
          this.guardando = false;
        }
      });
    } else {
      // Agregar sin imagen, usará imagen por defecto
      this.productService.agregarProducto(this.productoNuevo).subscribe({
        next: (resp) => {
          console.log('Producto sin imagen agregado:', resp);
          this.cargarProductos();
          this.productoNuevo = this.resetProducto();
          this.guardando = false;
        },
        error: (err) => {
          console.error('Error al agregar producto sin imagen:', err);
          this.guardando = false;
        }
      });
    }
  }

  finalizarGuardado(): void {
    this.cargarProductos();
    this.productoNuevo = this.resetProducto();
    this.imagenSeleccionada = null;
    this.guardando = false;
  }

  editarProducto(producto: Producto): void {
    this.modoEdicion = true;
    this.idEditando = producto.id!;
    this.productoNuevo = { ...producto };
  }

  actualizarProducto(): void {
    if (this.idEditando !== null) {
      this.productService.actualizarProducto(this.idEditando, this.productoNuevo).subscribe(() => {
        this.cargarProductos();
        this.cancelarEdicion();
      });
    }
  }

  cancelarEdicion(): void {
    this.modoEdicion = false;
    this.idEditando = null;
    this.productoNuevo = this.resetProducto();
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
      this.productService.eliminarProducto(this.idParaEliminar).subscribe({
        next: () => {
          this.mensaje = 'Producto eliminado correctamente.';
          this.colorMensaje = 'success';
          this.cancelarEliminacion(); // ✅ Cierra el modal inmediatamente
          this.cdRef.detectChanges();

          setTimeout(() => {
            this.mensaje = '';
            this.cdRef.detectChanges();
          }, 4000);

          this.cargarProductos();
        },
        error: (err) => {
          const errorMsg = err.error?.error || 'No se puede eliminar el producto porque está siendo usado en pedidos.';
          this.mensaje = errorMsg;
          this.colorMensaje = 'danger';
          this.cancelarEliminacion(); // ✅ También se cierra si hay error
          this.cdRef.detectChanges();

          setTimeout(() => {
            this.mensaje = '';
            this.cdRef.detectChanges();
          }, 4000);
        }
      });
    }
  }

  resetProducto(): Producto {
    return {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      marca: ''
    };
  }

  validarFormulario() {
    // Dispara detección de cambios para evitar el problema del doble clic
    this.cdRef.detectChanges();
  }
}