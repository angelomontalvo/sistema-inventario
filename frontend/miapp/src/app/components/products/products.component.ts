//components/products

//products.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { ProductVentaService, ProductoVenta } from '../shared/productventa.service';
import { RouterModule } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent implements OnInit, OnDestroy {
  productos: ProductoVenta[] = [];
  cargando = true;
  private navSubscription!: Subscription;
  productosConStock: ProductoVenta[] = [];
  productosSinStock: ProductoVenta[] = [];
  
  constructor(
    private productVentaService: ProductVentaService,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
    this.navSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.cargarDatos();
      });
  }

  ngOnDestroy(): void {
    if (this.navSubscription) {
      this.navSubscription.unsubscribe();
    }
  }

  cargarDatos(): void {
    this.cargando = true;
    this.productVentaService.getProductosVenta().subscribe((data) => {
      this.productos = data;
      this.productosConStock = data.filter(p => p.stock > 0);
      this.productosSinStock = data.filter(p => p.stock === 0);
      this.cargando = false;
      this.cdRef.detectChanges(); // 💡 Forzar actualización del DOM
    });
  }
}
