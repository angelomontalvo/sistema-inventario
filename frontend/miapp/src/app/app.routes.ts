//app.routes.ts
import { Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth.component';
import { ProductsComponent } from './components/products/products.component';
import { InventoryComponent } from './components/inventory/inventory.component';
import { PaymentComponent } from './components/payment/payment.component';
import { clientes } from './components/clientes/clientes';
import { PedidosComponent } from './components/pedidos/pedido.component';

export const routes: Routes = [
  { path: 'auth', component: AuthComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'inventory', component: InventoryComponent },
  { path: 'payment', component: PaymentComponent },
  { path: 'clientes', component: clientes },
  { path: 'pedidos', component: PedidosComponent },
  { path: '', redirectTo: '/auth', pathMatch: 'full' } // Ruta por defecto
];
