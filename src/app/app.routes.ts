import { Routes } from '@angular/router';
import { ProductosComponent } from './components/productos/productos.component';
import { DeudoresComponent } from './components/deudores/deudores.component';
import { VentasComponent } from './components/ventas/ventas.component';
import { ReportesComponent } from './components/reportes/reportes.component';
import { StockComponent } from './components/stock/stock.component';
import { AdminDashboardComponent } from './components/admin/admin-dashboard.component';
import { AdminProductosComponent } from './components/admin/admin-productos.component';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/productos', pathMatch: 'full' },
  { path: 'productos', component: ProductosComponent },
  { path: 'deudores', component: DeudoresComponent },
  { path: 'ventas', component: VentasComponent },
  { path: 'reportes', component: ReportesComponent },
  { path: 'stock', component: StockComponent },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: 'admin/productos', component: AdminProductosComponent, canActivate: [adminGuard] }
];
