import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { VentaService } from '../../services/venta.service';
import { ProductoService } from '../../services/producto.service';
import { HttpClient } from '@angular/common/http';
import { Producto } from '../../models/producto.model';
// import jsPDF from 'jspdf'; // Descomentar después de: npm install jspdf

interface ReporteGanancias {
  fechaInicio: string;
  fechaFin: string;
  periodo: string;
  totalVentas: number;
  totalCostoProveedor: number;
  gananciaTotal: number;
  porcentajeGananciaPromedio: number;
  productosVendidos: ProductoGanancia[];
  cantidadProductosVendidos: number;
  cantidadVentasRealizadas: number;
  ventaPromedio: number;
}

interface ProductoGanancia {
  productoId: number;
  nombreProducto: string;
  cantidadVendida: number;
  precioProveedor: number;
  precioPublico: number;
  ganancia: number;
  porcentajeGanancia: number;
  totalVentasProducto: number;
  gananciaTotalProducto: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div>
          <h2><i class="bi bi-shield-check"></i> Panel de Administración</h2>
          <p class="text-muted">Información confidencial - Solo para administradores</p>
        </div>
        <div class="header-actions">
          <button class="btn-stock" (click)="irAStock()">
            <i class="bi bi-clipboard-check"></i> Ver Pedidos
          </button>
          <button class="btn-productos" (click)="irAProductos()">
            <i class="bi bi-box-seam"></i> Administrar Precios
          </button>
          <button class="btn-logout" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i> Cerrar Sesión
          </button>
        </div>
      </div>

      <!-- Filtros de Periodo -->
      <div class="filters-section">
        <h3><i class="bi bi-calendar-range"></i> Consultar Ventas por Fecha</h3>
        
        <div class="date-filters">
          <div class="date-group">
            <label><i class="bi bi-calendar-event"></i> Fecha Inicio:</label>
            <input type="date" 
                   class="date-input" 
                   [(ngModel)]="fechaInicio"
                   [max]="getFechaMaxima()">
          </div>
          
          <div class="date-group">
            <label><i class="bi bi-calendar-check"></i> Fecha Fin:</label>
            <input type="date" 
                   class="date-input" 
                   [(ngModel)]="fechaFin"
                   [max]="getFechaMaxima()">
          </div>
          
          <button class="btn-buscar" (click)="buscarPorFechas()">
            <i class="bi bi-search"></i> Buscar
          </button>
        </div>
      </div>

      <!-- Botón Pedido Confidencial -->
      <div class="confidencial-section">
        <button class="btn-pedido-confidencial" (click)="generarPedidoConfidencial()">
          <i class="bi bi-lock-fill"></i> 📦 Ver Pedido Confidencial (con precios proveedor)
        </button>
        <p class="confidencial-note">Este reporte incluye costos y ganancias estimadas</p>
      </div>

      <!-- Resumen de Ventas -->
      <div class="summary-section">
        <h3>
          <i class="bi bi-bar-chart"></i>
          Resumen de Ventas
        </h3>
        <div class="cards-grid">
          <div class="stat-card ingresos">
            <div class="card-icon"><i class="bi bi-cash-coin"></i></div>
            <div class="card-content">
              <h4>Ingresos del Día</h4>
              <p class="stat-value">\${{ gananciasHoy?.totalVentas || 0 | number:'1.2-2' }}</p>
              <small class="stat-description">Total vendido</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Ganancias del Día -->
      <div class="ganancias-section" *ngIf="gananciasHoy && gananciasHoy.cantidadVentasRealizadas > 0">
        <h3><i class="bi bi-graph-up-arrow"></i> Ganancias del Día</h3>
        <div class="cards-grid">
          <div class="stat-card productos">
            <div class="card-icon"><i class="bi bi-box-seam"></i></div>
            <div class="card-content">
              <h4>Tipos de Productos</h4>
              <p class="stat-value">{{ gananciasHoy.cantidadProductosVendidos || 0 }}</p>
              <small class="stat-description">Productos diferentes vendidos</small>
            </div>
          </div>

          <div class="stat-card costos">
            <div class="card-icon"><i class="bi bi-receipt"></i></div>
            <div class="card-content">
              <h4>Costos Totales</h4>
              <p class="stat-value">\${{ gananciasHoy.totalCostoProveedor || 0 | number:'1.2-2' }}</p>
              <span class="stat-label">Precio proveedor</span>
            </div>
          </div>

          <div class="stat-card ganancia">
            <div class="card-icon"><i class="bi bi-trophy"></i></div>
            <div class="card-content">
              <h4>Ganancia Neta</h4>
              <p class="stat-value profit">\${{ gananciasHoy.gananciaTotal || 0 | number:'1.2-2' }}</p>
              <span class="stat-label">{{ gananciasHoy.porcentajeGananciaPromedio || 0 | number:'1.1-1' }}% de margen</span>
            </div>
          </div>
        </div>

        <!-- Desglose por Producto -->
        <div class="productos-table" *ngIf="gananciasHoy && gananciasHoy.productosVendidos && gananciasHoy.productosVendidos.length > 0">
          <div class="table-header">
            <h4><i class="bi bi-table"></i> Desglose por Producto</h4>
            <button class="btn-download" (click)="descargarReporte()">
              <i class="bi bi-download"></i> Descargar Reporte
            </button>
          </div>
          <table class="table" id="tabla-ganancias">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio Proveedor</th>
                <th>Precio Público</th>
                <th>Ingresos</th>
                <th>Ganancia</th>
                <th>Margen</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let producto of gananciasHoy.productosVendidos">
                <td class="fw-bold">{{ producto.nombreProducto }}</td>
                <td>{{ producto.cantidadVendida }}</td>
                <td>\${{ producto.precioProveedor | number:'1.2-2' }}</td>
                <td>\${{ producto.precioPublico | number:'1.2-2' }}</td>
                <td>\${{ producto.totalVentasProducto | number:'1.2-2' }}</td>
                <td class="text-success fw-bold">\${{ producto.gananciaTotalProducto | number:'1.2-2' }}</td>
                <td>
                  <span class="badge">{{ producto.porcentajeGanancia | number:'1.1-1' }}%</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Mensaje si no hay datos -->
      <div class="empty-state" *ngIf="!gananciasHoy || !gananciasHoy.productosVendidos || gananciasHoy.productosVendidos.length === 0">
        <i class="bi bi-inbox"></i>
        <p>No hay ventas registradas hoy ({{ getCurrentDate() }})</p>
        <p class="text-muted" style="font-size: 0.9rem;">Las ventas mostradas son del día actual</p>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(255, 165, 0, 0.3);
    }

    .dashboard-header h2 {
      margin: 0;
      color: #1a1a1a;
      font-weight: bold;
      text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.5);
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .btn-stock {
      background: white;
      color: #17a2b8;
      border: 2px solid white;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .btn-stock:hover {
      background: #fff;
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(23, 162, 184, 0.3);
    }

    .btn-productos {
      background: white;
      color: #ff9800;
      border: 2px solid white;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .btn-productos:hover {
      background: #fff;
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
    }

    .btn-logout {
      background: #dc3545;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 8px rgba(220, 53, 69, 0.3);
    }

    .btn-logout:hover {
      background: #c82333;
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(220, 53, 69, 0.4);
    }

    .filters-section {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .filters-section h3 {
      margin-bottom: 1.5rem;
      color: #333;
    }

    .date-filters {
      display: flex;
      gap: 1.5rem;
      align-items: flex-end;
      flex-wrap: wrap;
    }

    .confidencial-section {
      background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 50%, #ffe082 100%);
      border: 3px solid #ffa000;
      border-radius: 16px;
      padding: 2.5rem;
      margin-bottom: 2rem;
      text-align: center;
      box-shadow: 0 8px 24px rgba(255, 160, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.3);
      position: relative;
      overflow: hidden;
    }

    .confidencial-section::before {
      content: '🔒';
      position: absolute;
      top: -20px;
      right: -20px;
      font-size: 120px;
      opacity: 0.08;
      transform: rotate(-15deg);
    }

    .confidencial-section::after {
      content: '🔒';
      position: absolute;
      bottom: -20px;
      left: -20px;
      font-size: 120px;
      opacity: 0.08;
      transform: rotate(15deg);
    }

    .btn-pedido-confidencial {
      background: linear-gradient(145deg, #d32f2f 0%, #c62828 50%, #b71c1c 100%);
      color: white;
      border: 2px solid #b71c1c;
      padding: 1.25rem 2.5rem;
      border-radius: 12px;
      font-size: 1.2rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
      box-shadow: 0 8px 20px rgba(211, 47, 47, 0.45), 0 4px 8px rgba(0, 0, 0, 0.15);
      display: inline-flex;
      align-items: center;
      gap: 0.85rem;
      position: relative;
      overflow: hidden;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .btn-pedido-confidencial::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 0;
      height: 0;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      transform: translate(-50%, -50%);
      transition: width 0.6s, height 0.6s;
    }

    .btn-pedido-confidencial:hover::before {
      width: 300px;
      height: 300px;
    }

    .btn-pedido-confidencial:hover {
      background: linear-gradient(145deg, #e53935 0%, #d32f2f 50%, #c62828 100%);
      transform: translateY(-4px) scale(1.03);
      box-shadow: 0 12px 28px rgba(211, 47, 47, 0.55), 0 6px 12px rgba(0, 0, 0, 0.2);
      border-color: #d32f2f;
    }

    .btn-pedido-confidencial:active {
      transform: translateY(-2px) scale(1.01);
      box-shadow: 0 6px 16px rgba(211, 47, 47, 0.4), 0 3px 8px rgba(0, 0, 0, 0.15);
    }

    .confidencial-note {
      margin-top: 1.25rem;
      color: #e65100;
      font-style: italic;
      font-size: 1rem;
      font-weight: 600;
      text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
      padding: 0.75rem;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 8px;
      display: inline-block;
    }

    .date-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      flex: 1;
      min-width: 200px;
    }

    .date-group label {
      font-weight: 600;
      color: #555;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .date-input {
      padding: 0.75rem 1rem;
      border: 2px solid #dee2e6;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s;
      background: white;
    }

    .date-input:focus {
      outline: none;
      border-color: #ffc107;
      box-shadow: 0 0 0 3px rgba(255, 193, 7, 0.1);
    }

    .btn-buscar {
      background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
      color: white;
      border: none;
      padding: 0.75rem 2rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 8px rgba(40, 167, 69, 0.3);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 140px;
      justify-content: center;
    }

    .btn-buscar:hover {
      background: linear-gradient(135deg, #218838 0%, #1aa179 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(40, 167, 69, 0.4);
    }

    .btn-buscar i {
      font-size: 1.1rem;
    }

    .summary-section, .ganancias-section {
      margin-bottom: 2rem;
    }

    h3 {
      color: #333;
      margin-bottom: 1rem;
      font-weight: bold;
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      display: flex;
      gap: 1rem;
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    }

    .card-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
    }

    .ventas .card-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .ingresos .card-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .productos .card-icon {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .costos .card-icon {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      color: white;
    }

    .ganancia .card-icon {
      background: linear-gradient(135deg, #30cfd0 0%, #330867 100%);
      color: white;
    }

    .card-content {
      flex: 1;
    }

    .card-content h4 {
      margin: 0 0 0.5rem 0;
      color: #666;
      font-size: 0.9rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      margin: 0;
      font-size: 2rem;
      font-weight: bold;
      color: #333;
    }

    .stat-description {
      display: block;
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.8);
      margin-top: 0.25rem;
      font-weight: 400;
      font-style: italic;
    }

    .stat-value.profit {
      color: #28a745;
    }

    .stat-label {
      font-size: 0.85rem;
      color: #999;
    }

    .productos-table {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .table-header h4 {
      margin: 0;
    }

    .btn-download {
      background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 8px rgba(40, 167, 69, 0.3);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-download:hover {
      background: linear-gradient(135deg, #218838 0%, #1aa179 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(40, 167, 69, 0.4);
    }

    .btn-download i {
      font-size: 1.2rem;
    }

    .productos-table h4 {
      margin-bottom: 1rem;
      color: #333;
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table thead {
      background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    }

    .table thead th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #1a1a1a;
      border: none;
    }

    .table thead th:first-child {
      border-radius: 8px 0 0 0;
    }

    .table thead th:last-child {
      border-radius: 0 8px 0 0;
    }

    .table tbody tr {
      border-bottom: 1px solid #eee;
      transition: background 0.2s;
    }

    .table tbody tr:hover {
      background: #f8f9fa;
    }

    .table tbody td {
      padding: 1rem;
    }

    .badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #999;
    }

    .empty-state i {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .text-danger {
      color: #dc3545 !important;
    }

    .text-success {
      color: #28a745 !important;
    }

    .text-muted {
      color: #6c757d !important;
    }

    .fw-bold {
      font-weight: bold !important;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  ventasHoy: any[] = [];
  gananciasHoy: ReporteGanancias | null = null;
  fechaInicio: string = '';
  fechaFin: string = '';
  productos: Producto[] = [];

  constructor(
    private authService: AuthService,
    private ventaService: VentaService,
    private productoService: ProductoService,
    private http: HttpClient,
    private router: Router,
    private sanitizer: DomSanitizer
  ) {
    // Inicializar con la fecha actual
    const hoy = new Date().toISOString().split('T')[0];
    this.fechaInicio = hoy;
    this.fechaFin = hoy;
  }

  /**
   * Sanitiza texto para prevenir XSS
   */
  private sanitizeText(text: string): string {
    if (!text) return '';
    return text.replace(/[<>\"'&]/g, (char) => {
      const map: { [key: string]: string } = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;'
      };
      return map[char] || char;
    });
  }

  ngOnInit() {
    // Verificar autenticación
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }

    this.cargarDatos();
  }

  cargarDatos() {
    // Por defecto cargar el día actual
    this.buscarPorFechas();
  }

  buscarPorFechas() {
    if (!this.fechaInicio || !this.fechaFin) {
      alert('Por favor selecciona las fechas de inicio y fin');
      return;
    }

    if (this.fechaInicio > this.fechaFin) {
      alert('La fecha de inicio no puede ser mayor a la fecha fin');
      return;
    }

    // Si es el mismo día, usar el endpoint de día
    if (this.fechaInicio === this.fechaFin) {
      const url = `http://localhost:8090/api/v1/ganancias/dia?fecha=${this.fechaInicio}`;
      this.http.get<ReporteGanancias>(url).subscribe({
        next: (data) => {
          console.log('✅ Ganancias recibidas:', data);
          this.gananciasHoy = data;
          this.procesarDatos(data);
        },
        error: (err: any) => {
          console.error('❌ Error al cargar ganancias:', err);
          this.gananciasHoy = null;
          this.ventasHoy = [];
        }
      });
    } else {
      // Para rango de fechas, usar endpoint personalizado
      const url = `http://localhost:8090/api/v1/ganancias/rango?fechaInicio=${this.fechaInicio}&fechaFin=${this.fechaFin}`;
      this.http.get<ReporteGanancias>(url).subscribe({
        next: (data) => {
          console.log('✅ Ganancias de rango recibidas:', data);
          this.gananciasHoy = data;
          this.procesarDatos(data);
        },
        error: (err: any) => {
          console.error('❌ Error al cargar ganancias:', err);
          // Si el endpoint de rango no existe, calculamos manualmente
          this.gananciasHoy = null;
          this.ventasHoy = [];
        }
      });
    }
  }

  procesarDatos(data: ReporteGanancias) {
    if (data && data.productosVendidos) {
      this.ventasHoy = data.productosVendidos.map((p: any) => ({
        productoNombre: p.nombreProducto,
        cantidad: p.cantidadVendida,
        total: p.totalVentasProducto
      }));
    }
  }

  cargarDatosPorFecha() {
    const url = `http://localhost:8090/api/v1/ganancias/dia?fecha=${this.fechaInicio}`;
    this.http.get<ReporteGanancias>(url)
      .subscribe({
        next: (data) => {
          console.log('✅ Ganancias recibidas:', data);
          this.gananciasHoy = data;
          
          if (data && data.productosVendidos) {
            this.ventasHoy = data.productosVendidos.map((p: any) => ({
              productoNombre: p.nombreProducto,
              cantidad: p.cantidadVendida,
              total: p.totalVentasProducto
            }));
          }
        },
        error: (err: any) => {
          console.error('❌ Error al cargar ganancias:', err);
          this.gananciasHoy = null;
          this.ventasHoy = [];
        }
      });
  }

  cargarDatosSemana() {
    const url = 'http://localhost:8090/api/v1/ganancias/semana-actual';
    this.http.get<ReporteGanancias>(url)
      .subscribe({
        next: (data) => {
          console.log('✅ Ganancias de la semana:', data);
          this.gananciasHoy = data;
          
          if (data && data.productosVendidos) {
            this.ventasHoy = data.productosVendidos.map((p: any) => ({
              productoNombre: p.nombreProducto,
              cantidad: p.cantidadVendida,
              total: p.totalVentasProducto
            }));
          }
        },
        error: (err: any) => {
          console.error('❌ Error:', err);
          this.gananciasHoy = null;
          this.ventasHoy = [];
        }
      });
  }

  cargarDatosMes() {
    const url = 'http://localhost:8090/api/v1/ganancias/mes-actual';
    this.http.get<ReporteGanancias>(url)
      .subscribe({
        next: (data) => {
          console.log('✅ Ganancias del mes:', data);
          this.gananciasHoy = data;
          
          if (data && data.productosVendidos) {
            this.ventasHoy = data.productosVendidos.map((p: any) => ({
              productoNombre: p.nombreProducto,
              cantidad: p.cantidadVendida,
              total: p.totalVentasProducto
            }));
          }
        },
        error: (err: any) => {
          console.error('❌ Error:', err);
          this.gananciasHoy = null;
          this.ventasHoy = [];
        }
      });
  }

  getFechaMaxima(): string {
    return new Date().toISOString().split('T')[0];
  }

  calcularIngresos(): number {
    return this.ventasHoy.reduce((sum, venta) => sum + venta.total, 0);
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('es-MX');
  }

  irAProductos() {
    this.router.navigate(['/admin/productos']);
  }

  irAStock() {
    this.router.navigate(['/stock']);
  }

  generarPedidoConfidencial() {
    // Cargar productos con bajo stock
    this.productoService.obtenerTodos().subscribe({
      next: (response: any) => {
        let productos = Array.isArray(response) ? response : (response.Data || []);
        
        // Filtrar productos con bajo stock (menos de 10)
        const productosAPedir = productos.filter((p: Producto) => p.stock < 10);
        
        if (productosAPedir.length === 0) {
          alert('No hay productos con bajo stock para generar pedido');
          return;
        }
        
        this.generarPDFConfidencial(productosAPedir);
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        alert('Error al cargar productos');
      }
    });
  }

  generarPDFConfidencial(productos: Producto[]) {
    const fecha = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    let totalCosto = 0;
    let totalCostoProveedor = 0;
    let totalUnidades = 0;
    
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 40px;
            color: #333;
            position: relative;
          }
          
          /* Marca de agua de seguridad */
          body::before {
            content: "CONFIDENCIAL";
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 120px;
            font-weight: bold;
            color: rgba(220, 53, 69, 0.08);
            z-index: -1;
            pointer-events: none;
            white-space: nowrap;
          }
          
          body::after {
            content: "🔒 El Reŷ 👑 - DOCUMENTO PRIVADO 🔒";
            position: fixed;
            bottom: 50%;
            left: 50%;
            transform: translate(-50%, 200px) rotate(-45deg);
            font-size: 60px;
            font-weight: bold;
            color: rgba(255, 193, 7, 0.08);
            z-index: -1;
            pointer-events: none;
            white-space: nowrap;
          }
          
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #dc3545;
            padding-bottom: 20px;
            position: relative;
            z-index: 1;
            background: white;
          }
          .header h1 {
            color: #dc3545;
            margin: 0;
            font-size: 32px;
          }
          .confidencial-badge {
            background-color: #dc3545;
            color: white;
            padding: 5px 15px;
            border-radius: 4px;
            font-size: 14px;
            display: inline-block;
            margin-left: 10px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .info-box {
            background-color: #fff3cd;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            border: 2px solid #ffc107;
          }
          .info-box p {
            margin: 8px 0;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th {
            background-color: #dc3545;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: bold;
          }
          td {
            padding: 10px;
            border-bottom: 1px solid #ddd;
          }
          tr:hover {
            background-color: #f8f9fa;
          }
          .proveedor-badge {
            background-color: #dc3545;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
          }
          .stock-badge {
            background-color: #ffc107;
            color: white;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 12px;
          }
          .costo-row {
            background-color: #dc3545;
            color: white;
            font-weight: bold;
          }
          .total-row {
            background-color: #28a745;
            color: white;
            font-weight: bold;
            font-size: 18px;
          }
          .ganancia-row {
            background-color: #17a2b8;
            color: white;
            font-weight: bold;
            font-size: 18px;
          }
          .total-row td, .costo-row td, .ganancia-row td {
            padding: 15px;
            border: none;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
            font-size: 12px;
            border-top: 2px solid #dc3545;
            padding-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🛒 ORDEN DE PEDIDO <span class="confidencial-badge">🔒 CONFIDENCIAL</span></h1>
          <p><strong>El Reŷ 👑</strong></p>
          <p>Fecha: ${fecha}</p>
        </div>
        
        <div class="info-box">
          <p><strong>⚠️ DOCUMENTO CONFIDENCIAL - Solo para administradores</strong></p>
          <p><strong>Total de Productos a Pedir:</strong> ${productos.length}</p>
          <p><strong>Productos con stock bajo (menos de 10 unidades)</strong></p>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Cantidad a Pedir</th>
              <th>Stock Actual</th>
              <th>Precio Proveedor</th>
              <th>Precio Unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
    `;

    productos.forEach((p, index) => {
      const cantidadAPedir = 20; // Cantidad fija para pedir
      const subtotal = cantidadAPedir * p.precio;
      const costoProveedor = cantidadAPedir * (p.precioProveedor || 0);
      totalCosto += subtotal;
      totalCostoProveedor += costoProveedor;
      totalUnidades += cantidadAPedir;
      
      // Sanitizar nombre del producto para prevenir XSS
      const nombreSanitizado = this.sanitizeText(p.nombre || 'Sin nombre');
      
      htmlContent += `
            <tr>
              <td>${index + 1}</td>
              <td><strong>${nombreSanitizado}</strong></td>
              <td><strong>${cantidadAPedir}</strong></td>
              <td><span class="stock-badge">${p.stock}</span></td>
              <td><span class="proveedor-badge">$${(p.precioProveedor || 0).toFixed(2)}</span></td>
              <td>$${p.precio.toFixed(2)}</td>
              <td>$${subtotal.toFixed(2)}</td>
            </tr>
      `;
    });

    htmlContent += `
          </tbody>
          <tfoot>
            <tr class="costo-row">
              <td colspan="4" style="text-align: right;">🔒 COSTO PROVEEDOR (CONFIDENCIAL):</td>
              <td colspan="3"><strong>$${totalCostoProveedor.toFixed(2)}</strong></td>
            </tr>
            <tr class="total-row">
              <td colspan="4" style="text-align: right;">TOTAL ESTIMADO VENTA:</td>
              <td colspan="3"><strong>$${totalCosto.toFixed(2)}</strong></td>
            </tr>
            <tr class="ganancia-row">
              <td colspan="4" style="text-align: right;">💰 GANANCIA ESTIMADA:</td>
              <td colspan="3"><strong>$${(totalCosto - totalCostoProveedor).toFixed(2)}</strong></td>
            </tr>
          </tfoot>
        </table>
        
        <div class="footer">
          <p><strong>🔒 DOCUMENTO CONFIDENCIAL</strong></p>
          <p>Este reporte contiene información sensible de costos, ganancias y precios de proveedor.</p>
          <p>Total de unidades a pedir: ${totalUnidades}</p>
          <p>© ${new Date().getFullYear()} El Reŷ 👑 - Sistema de Gestión</p>
        </div>
      </body>
      </html>
    `;

    // Crear ventana de impresión
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      printWindow.onload = () => {
        printWindow.print();
      };
      
      console.log('📄 Pedido confidencial generado con éxito');
    } else {
      alert('No se pudo abrir la ventana de impresión. Verifique que no esté bloqueada por el navegador');
    }
  }

  descargarReporte() {
    if (!this.gananciasHoy) return;

    const fecha = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const periodo = `${this.fechaInicio} al ${this.fechaFin}`;
    
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 40px;
            color: #333;
            position: relative;
          }
          
          /* Marca de agua de seguridad */
          body::before {
            content: "CONFIDENCIAL";
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 120px;
            font-weight: bold;
            color: rgba(255, 193, 7, 0.06);
            z-index: -1;
            pointer-events: none;
            white-space: nowrap;
          }
          
          body::after {
            content: "👑 El Reŷ 👑";
            position: fixed;
            bottom: 50%;
            left: 50%;
            transform: translate(-50%, 200px) rotate(-45deg);
            font-size: 80px;
            font-weight: bold;
            color: rgba(255, 193, 7, 0.05);
            z-index: -1;
            pointer-events: none;
            white-space: nowrap;
          }
          
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #ffc107;
            padding-bottom: 20px;
            position: relative;
            z-index: 1;
            background: white;
          }
          .header h1 {
            color: #ffc107;
            margin: 0;
            font-size: 32px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .info-box {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .info-box p {
            margin: 8px 0;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th {
            background-color: #ffc107;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: bold;
          }
          td {
            padding: 10px;
            border-bottom: 1px solid #ddd;
          }
          tr:hover {
            background-color: #f8f9fa;
          }
          .total-row {
            background-color: #28a745;
            color: white;
            font-weight: bold;
            font-size: 18px;
          }
          .total-row td {
            padding: 15px;
            border: none;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
            font-size: 12px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .confidencial {
            background-color: #dc3545;
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 12px;
            display: inline-block;
            margin-left: 10px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 REPORTE DE GANANCIAS <span class="confidencial">CONFIDENCIAL</span></h1>
          <p><strong>El Reŷ 👑</strong></p>
          <p>Fecha: ${fecha}</p>
        </div>
        
        <div class="info-box">
          <p><strong>Período:</strong> ${periodo}</p>
          <p><strong>Total Ingresos:</strong> $${this.gananciasHoy.totalVentas?.toFixed(2) || '0.00'}</p>
          <p><strong>Ganancia Neta:</strong> $${this.gananciasHoy.gananciaTotal?.toFixed(2) || '0.00'}</p>
          <p><strong>Margen Promedio:</strong> ${this.gananciasHoy.porcentajeGananciaPromedio?.toFixed(1) || '0.0'}%</p>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio Proveedor</th>
              <th>Precio Público</th>
              <th>Ingresos</th>
              <th>Ganancia</th>
              <th>Margen</th>
            </tr>
          </thead>
          <tbody>
    `;

    if (this.gananciasHoy.productosVendidos && this.gananciasHoy.productosVendidos.length > 0) {
      this.gananciasHoy.productosVendidos.forEach((producto, index) => {
        // Sanitizar nombre del producto para prevenir XSS
        const nombreSanitizado = this.sanitizeText(producto.nombreProducto || 'Sin nombre');
        
        htmlContent += `
            <tr>
              <td>${index + 1}</td>
              <td><strong>${nombreSanitizado}</strong></td>
              <td>${producto.cantidadVendida}</td>
              <td>$${producto.precioProveedor.toFixed(2)}</td>
              <td>$${producto.precioPublico.toFixed(2)}</td>
              <td>$${producto.totalVentasProducto.toFixed(2)}</td>
              <td>$${producto.gananciaTotalProducto.toFixed(2)}</td>
              <td>${producto.porcentajeGanancia.toFixed(1)}%</td>
            </tr>
        `;
      });
    }

    htmlContent += `
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td colspan="5"><strong>TOTAL ESTIMADO:</strong></td>
              <td><strong>$${this.gananciasHoy.totalVentas?.toFixed(2) || '0.00'}</strong></td>
              <td colspan="2"><strong>Ganancia: $${this.gananciasHoy.gananciaTotal?.toFixed(2) || '0.00'}</strong></td>
            </tr>
          </tfoot>
        </table>
        
        <div class="footer">
          <p>🔒 Este documento contiene información confidencial del negocio.</p>
          <p>© ${new Date().getFullYear()} El Reŷ 👑 - Sistema de Gestión</p>
        </div>
      </body>
      </html>
    `;

    // Crear ventana de impresión
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Esperar a que se cargue el contenido y luego imprimir
      printWindow.onload = () => {
        printWindow.print();
      };
      
      console.log('📄 Reporte El Reŷ 👑 generado. Use "Guardar como PDF" en la ventana de impresión');
    } else {
      console.error('No se pudo abrir la ventana de impresión');
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
