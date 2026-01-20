import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { ProductoService } from '../../services/producto.service';

interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  precioProveedor: number;
  precioPublico: number;
  stock: number;
  categoria: string;
}

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-productos">
      <!-- Notificaciones Toast -->
      <div class="toast-container">
        <div class="toast" [class.show]="mostrarNotificacion" [class.success]="tipoNotificacion === 'success'" [class.error]="tipoNotificacion === 'error'" [class.warning]="tipoNotificacion === 'warning'">
          <i class="bi" [class.bi-check-circle-fill]="tipoNotificacion === 'success'" [class.bi-x-circle-fill]="tipoNotificacion === 'error'" [class.bi-exclamation-triangle-fill]="tipoNotificacion === 'warning'"></i>
          <span>{{ mensajeNotificacion }}</span>
        </div>
      </div>

      <!-- Modal de Confirmación -->
      <div class="modal-overlay" *ngIf="mostrarModalConfirmacion" (click)="cancelarEliminacion()">
        <div class="modal-confirm" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <i class="bi bi-exclamation-triangle"></i>
            <h3>Confirmar Eliminación</h3>
          </div>
          <div class="modal-body">
            <p>¿Estás seguro de eliminar este producto?</p>
            <p class="warning-text">Esta acción no se puede deshacer.</p>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" (click)="cancelarEliminacion()">
              <i class="bi bi-x-circle"></i> Cancelar
            </button>
            <button class="btn-confirm-delete" (click)="confirmarEliminacion()">
              <i class="bi bi-trash"></i> Eliminar
            </button>
          </div>
        </div>
      </div>

      <!-- Header -->
      <div class="header">
        <div>
          <h2><i class="bi bi-box-seam"></i> Gestión de Productos</h2>
          <p class="text-muted">Administración de precios y stock confidencial</p>
        </div>
        <div class="header-buttons">
          <button class="btn-pdf" (click)="generarPDFProductos()">
            <i class="bi bi-file-earmark-pdf"></i> Descargar PDF Confidencial
          </button>
          <button class="btn-back" (click)="volver()">
            <i class="bi bi-arrow-left"></i> Volver al Dashboard
          </button>
        </div>
      </div>

      <!-- Formulario de Producto -->
      <div class="form-section">
        <h3>
          <i class="bi" [class.bi-plus-circle]="!productoEditando" 
                       [class.bi-pencil-square]="productoEditando"></i>
          {{ productoEditando ? 'Editar Producto' : 'Nuevo Producto' }}
        </h3>
        
        <form class="producto-form" (ngSubmit)="guardarProducto()">
          <div class="form-row">
            <div class="form-group">
              <label><i class="bi bi-tag"></i> Nombre *</label>
              <input type="text" 
                     [(ngModel)]="productoForm.nombre" 
                     name="nombre"
                     placeholder="Ej: Arroz Blanco 1kg"
                     required>
            </div>

            <div class="form-group">
              <label><i class="bi bi-grid-3x3"></i> Categoría *</label>
              <select [(ngModel)]="productoForm.categoria" name="categoria" required>
                <option value="">Seleccionar...</option>
                <option value="Abarrotes">Abarrotes</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Lácteos">Lácteos</option>
                <option value="Carnes">Carnes</option>
                <option value="Frutas">Frutas</option>
                <option value="Verduras">Verduras</option>
                <option value="Limpieza">Limpieza</option>
                <option value="Snacks">Snacks</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label><i class="bi bi-text-left"></i> Descripción</label>
            <textarea [(ngModel)]="productoForm.descripcion" 
                      name="descripcion"
                      placeholder="Descripción del producto (opcional)"
                      rows="3"></textarea>
          </div>

          <div class="form-row prices-row">
            <div class="form-group price-input proveedor">
              <label><i class="bi bi-truck"></i> Precio Proveedor * <span class="confidential">CONFIDENCIAL</span></label>
              <div class="input-with-icon">
                <span class="currency">$</span>
                <input type="number" 
                       [(ngModel)]="productoForm.precioProveedor" 
                       name="precioProveedor"
                       placeholder="0.00"
                       step="0.01"
                       min="0"
                       required
                       (input)="calcularGanancia()">
              </div>
            </div>

            <div class="form-group price-input publico">
              <label><i class="bi bi-cash-coin"></i> Precio Público *</label>
              <div class="input-with-icon">
                <span class="currency">$</span>
                <input type="number" 
                       [(ngModel)]="productoForm.precioPublico" 
                       name="precioPublico"
                       placeholder="0.00"
                       step="0.01"
                       min="0"
                       required
                       (input)="calcularGanancia()">
              </div>
            </div>

            <div class="form-group price-input stock">
              <label><i class="bi bi-box"></i> Stock Inicial *</label>
              <div class="input-with-icon">
                <span class="currency-stock">#</span>
                <input type="number" 
                       [(ngModel)]="productoForm.stock" 
                       name="stock"
                       placeholder="0"
                       min="0"
                       required>
              </div>
            </div>
          </div>

          <!-- Resumen de Ganancia -->
          <div class="ganancia-preview" *ngIf="gananciaCalculada !== null">
            <div class="ganancia-info">
              <i class="bi bi-graph-up-arrow"></i>
              <div>
                <strong>Ganancia por unidad:</strong>
                <span class="ganancia-monto">\${{ gananciaCalculada | number:'1.2-2' }}</span>
                <span class="ganancia-porcentaje">({{ porcentajeGanancia | number:'1.1-1' }}%)</span>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-save" [disabled]="!formularioValido()">
              <i class="bi bi-check-circle"></i> 
              {{ productoEditando ? 'Actualizar' : 'Guardar' }} Producto
            </button>
            <button type="button" class="btn-cancel" (click)="cancelarEdicion()" *ngIf="productoEditando">
              <i class="bi bi-x-circle"></i> Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Lista de Productos -->
      <div class="productos-section">
        <div class="productos-header">
          <h3><i class="bi bi-list-ul"></i> Productos Registrados ({{ productosFiltrados.length }})</h3>
          
          <!-- Buscador -->
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input type="text" 
                   [(ngModel)]="terminoBusqueda"
                   (ngModelChange)="filtrarProductos()"
                   placeholder="Buscar por nombre o categoría..."
                   class="search-input">
            <button class="btn-clear" *ngIf="terminoBusqueda" (click)="limpiarBusqueda()">
              <i class="bi bi-x-circle"></i>
            </button>
          </div>
        </div>
        
        <div class="empty-state" *ngIf="productos.length === 0">
          <i class="bi bi-inbox"></i>
          <p>No hay productos registrados</p>
          <p class="text-muted">Agrega tu primer producto usando el formulario arriba</p>
        </div>

        <div class="empty-state" *ngIf="productos.length > 0 && productosFiltrados.length === 0">
          <i class="bi bi-search"></i>
          <p>No se encontraron productos</p>
          <p class="text-muted">Intenta con otro término de búsqueda</p>
        </div>

        <div class="table-container" *ngIf="productosFiltrados.length > 0">
          <table class="productos-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th class="confidential-col">Precio Proveedor</th>
                <th>Precio Público</th>
                <th class="confidential-col">Ganancia/Ud</th>
                <th class="confidential-col">Margen %</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let producto of productosFiltrados" 
                  [class.low-stock]="producto.stock < 10"
                  [class.nuevo-producto]="producto.id === productoRecienAgregado">
                <td>
                  <strong>{{ producto.nombre }}</strong>
                  <small *ngIf="producto.descripcion">{{ producto.descripcion }}</small>
                </td>
                <td><span class="badge-categoria">{{ producto.categoria }}</span></td>
                <td class="confidential-col text-danger">\${{ producto.precioProveedor | number:'1.2-2' }}</td>
                <td class="text-success fw-bold">\${{ producto.precioPublico | number:'1.2-2' }}</td>
                <td class="confidential-col text-success fw-bold">
                  \${{ (producto.precioPublico - producto.precioProveedor) | number:'1.2-2' }}
                </td>
                <td class="confidential-col">
                  <span class="badge-ganancia">
                    {{ ((producto.precioPublico - producto.precioProveedor) / producto.precioProveedor * 100) | number:'1.1-1' }}%
                  </span>
                </td>
                <td>
                  <span class="stock-badge" [class.low]="producto.stock < 10">
                    {{ producto.stock }} uds
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button class="btn-edit" (click)="editarProducto(producto)" title="Editar">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn-delete" (click)="eliminarProducto(producto.id!)" title="Eliminar">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="totales-row">
                <td colspan="2" class="text-end"><strong>TOTALES:</strong></td>
                <td class="confidential-col text-danger fw-bold">
                  \${{ calcularTotalPrecioProveedor() | number:'1.2-2' }}
                </td>
                <td class="text-success fw-bold">
                  \${{ calcularTotalPrecioPublico() | number:'1.2-2' }}
                </td>
                <td class="confidential-col text-success fw-bold">
                  \${{ calcularTotalGanancia() | number:'1.2-2' }}
                </td>
                <td class="confidential-col">
                  <span class="badge-ganancia">
                    {{ calcularMargenPromedio() | number:'1.1-1' }}%
                  </span>
                </td>
                <td>
                  <strong>{{ calcularTotalStock() }} uds</strong>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-productos {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
      position: relative;
    }

    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
    }

    .toast {
      background: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      gap: 1rem;
      min-width: 300px;
      transform: translateX(400px);
      opacity: 0;
      transition: all 0.3s ease-in-out;
    }

    .toast.show {
      transform: translateX(0);
      opacity: 1;
    }

    .toast.success {
      border-left: 4px solid #28a745;
    }

    .toast.success i {
      color: #28a745;
      font-size: 1.5rem;
    }

    .toast.error {
      border-left: 4px solid #dc3545;
    }

    .toast.error i {
      color: #dc3545;
      font-size: 1.5rem;
    }

    .toast span {
      font-weight: 500;
      color: #333;
    }

    .header {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
      padding: 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 12px rgba(255, 165, 0, 0.3);
    }

    .header h2 {
      margin: 0;
      color: #1a1a1a;
      font-weight: bold;
      text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.5);
    }

    .header-buttons {
      display: flex;
      gap: 1rem;
    }

    .btn-pdf {
      background: #dc3545;
      color: white;
      border: 2px solid #dc3545;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-pdf:hover {
      background: #c82333;
      border-color: #c82333;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(220, 53, 69, 0.4);
    }

    .btn-back {
      background: white;
      color: #ff9800;
      border: 2px solid white;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-back:hover {
      background: #fff;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .form-section, .productos-section {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    h3 {
      color: #333;
      margin-bottom: 1.5rem;
      font-weight: bold;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .producto-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }

    .prices-row {
      grid-template-columns: 1fr 1fr 0.8fr;
      gap: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: #555;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.95rem;
    }

    .confidential {
      background: #dc3545;
      color: white;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-size: 0.7rem;
      margin-left: 0.5rem;
      font-weight: bold;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 0.75rem;
      border: 2px solid #dee2e6;
      border-radius: 8px;
      font-size: 1rem;
      transition: all 0.3s;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #ffc107;
      box-shadow: 0 0 0 3px rgba(255, 193, 7, 0.1);
    }

    .price-input {
      flex: 1;
    }

    .price-input .input-with-icon {
      position: relative;
      display: flex;
      align-items: center;
    }

    .currency {
      position: absolute;
      left: 0.75rem;
      font-weight: bold;
      color: #666;
      font-size: 1.1rem;
    }

    .price-input input {
      padding-left: 2rem;
      font-weight: 600;
    }

    .price-input.proveedor {
      background: #fff3cd;
      padding: 1rem;
      border-radius: 8px;
      border: 2px solid #ffc107;
    }

    .price-input.publico {
      background: #d1ecf1;
      padding: 1rem;
      border-radius: 8px;
      border: 2px solid #17a2b8;
    }

    .price-input.stock {
      background: #e7f3ff;
      padding: 1rem;
      border-radius: 8px;
      border: 2px solid #007bff;
    }

    .currency-stock {
      position: absolute;
      left: 0.75rem;
      font-weight: bold;
      color: #007bff;
      font-size: 1.1rem;
    }

    .ganancia-preview {
      background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
      color: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 4px 8px rgba(40, 167, 69, 0.3);
    }

    .ganancia-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      font-size: 1.1rem;
    }

    .ganancia-info i {
      font-size: 2rem;
    }

    .ganancia-monto {
      font-size: 1.5rem;
      font-weight: bold;
      margin: 0 0.5rem;
    }

    .ganancia-porcentaje {
      background: rgba(255, 255, 255, 0.3);
      padding: 0.3rem 0.8rem;
      border-radius: 20px;
      font-weight: 600;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }

    .btn-save, .btn-cancel {
      padding: 0.75rem 2rem;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-save {
      background: #6c757d;
      color: white;
      flex: 1;
      font-size: 1.1rem;
      padding: 1rem 2rem;
    }

    .btn-save:hover:not(:disabled) {
      background: #5a6268;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(108, 117, 125, 0.3);
    }

    .btn-save:disabled {
      background: #adb5bd;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .btn-cancel {
      background: #6c757d;
      color: white;
    }

    .btn-cancel:hover {
      background: #5a6268;
    }

    .table-container {
      overflow-x: auto;
    }

    .productos-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .search-box {
      position: relative;
      display: flex;
      align-items: center;
      flex: 1;
      min-width: 300px;
      max-width: 500px;
    }

    .search-box i.bi-search {
      position: absolute;
      left: 1rem;
      color: #6c757d;
      font-size: 1.1rem;
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      padding: 0.75rem 3rem 0.75rem 2.5rem;
      border: 2px solid #dee2e6;
      border-radius: 25px;
      font-size: 1rem;
      transition: all 0.3s;
    }

    .search-input:focus {
      outline: none;
      border-color: #ffc107;
      box-shadow: 0 0 0 3px rgba(255, 193, 7, 0.1);
    }

    .btn-clear {
      position: absolute;
      right: 0.5rem;
      background: none;
      border: none;
      color: #6c757d;
      cursor: pointer;
      padding: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.2s;
    }

    .btn-clear:hover {
      background: #f8f9fa;
      color: #dc3545;
    }

    .btn-clear i {
      font-size: 1.2rem;
    }

    .productos-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 1rem;
    }

    .productos-table th {
      background: #f8f9fa;
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      border-bottom: 2px solid #dee2e6;
    }

    .confidential-col {
      background: #fff3cd;
    }

    .productos-table td {
      padding: 1rem;
      border-bottom: 1px solid #dee2e6;
    }

    .productos-table tfoot tr {
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-top: 3px solid #ffc107;
    }

    .totales-row td {
      padding: 1.25rem 1rem;
      font-weight: 600;
      font-size: 1.05rem;
      border-bottom: none;
    }

    .totales-row .confidential-col {
      background: #fff3cd;
      font-weight: 700;
    }

    .productos-table tr:hover {
      background: #f8f9fa;
    }

    .low-stock {
      background: #fff3cd !important;
    }

    .nuevo-producto {
      background: #d4edda !important;
      animation: highlight 3s ease-in-out;
    }

    @keyframes highlight {
      0% {
        background: #28a745;
        transform: scale(1.02);
      }
      10% {
        background: #d4edda;
      }
      100% {
        background: transparent;
        transform: scale(1);
      }
    }

    .badge-categoria {
      background: #6c757d;
      color: white;
      padding: 0.3rem 0.8rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .badge-ganancia {
      background: #28a745;
      color: white;
      padding: 0.3rem 0.8rem;
      border-radius: 20px;
      font-weight: 600;
    }

    .stock-badge {
      background: #17a2b8;
      color: white;
      padding: 0.3rem 0.8rem;
      border-radius: 20px;
      font-weight: 600;
    }

    .stock-badge.low {
      background: #dc3545;
    }

    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    .btn-edit, .btn-delete {
      padding: 0.5rem 0.75rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s;
      font-size: 1rem;
    }

    .btn-edit {
      background: #007bff;
      color: white;
    }

    .btn-edit:hover {
      background: #0056b3;
    }

    .btn-delete {
      background: #dc3545;
      color: white;
    }

    .btn-delete:hover {
      background: #c82333;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #999;
    }

    .empty-state i {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .text-muted {
      color: #6c757d;
    }

    .text-danger {
      color: #dc3545 !important;
    }

    .text-success {
      color: #28a745 !important;
    }

    .fw-bold {
      font-weight: bold !important;
    }

    small {
      display: block;
      color: #6c757d;
      font-size: 0.85rem;
      margin-top: 0.25rem;
    }

    /* Modal de Confirmación */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      animation: fadeIn 0.3s;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .modal-confirm {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s;
    }

    @keyframes slideUp {
      from {
        transform: translateY(50px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .modal-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .modal-header i {
      font-size: 2.5rem;
      color: #ffc107;
    }

    .modal-header h3 {
      margin: 0;
      color: #333;
      font-size: 1.5rem;
    }

    .modal-body {
      margin-bottom: 1.5rem;
    }

    .modal-body p {
      margin: 0.5rem 0;
      color: #555;
      font-size: 1rem;
    }

    .warning-text {
      color: #dc3545 !important;
      font-weight: 600;
    }

    .modal-footer {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    .btn-cancel, .btn-confirm-delete {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-cancel {
      background: #6c757d;
      color: white;
    }

    .btn-cancel:hover {
      background: #5a6268;
    }

    .btn-confirm-delete {
      background: #dc3545;
      color: white;
    }

    .btn-confirm-delete:hover {
      background: #c82333;
      transform: scale(1.05);
    }

    .toast.warning {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
    }
  `]
})
export class AdminProductosComponent implements OnInit {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  terminoBusqueda: string = '';
  productoForm: Producto = this.nuevoProducto();
  productoEditando: Producto | null = null;
  gananciaCalculada: number | null = null;
  porcentajeGanancia: number = 0;
  productoRecienAgregado: number | null = null;
  
  // Sistema de notificaciones
  mostrarNotificacion: boolean = false;
  mensajeNotificacion: string = '';
  tipoNotificacion: 'success' | 'error' | 'warning' = 'success';
  
  // Modal de confirmación
  mostrarModalConfirmacion: boolean = false;
  productoAEliminar: number | null = null;

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private productoService: ProductoService
  ) {}

  ngOnInit() {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }
    this.cargarProductos();
  }

  nuevoProducto(): Producto {
    return {
      nombre: '',
      descripcion: '',
      precio: 0,
      precioProveedor: 0,
      precioPublico: 0,
      stock: 0,
      categoria: ''
    };
  }

  cargarProductos() {
    this.productoService.obtenerTodos().subscribe({
      next: (response: any) => {
        // Verificar diferentes estructuras de respuesta
        if (response && response.Data) {
          this.productos = Array.isArray(response.Data) ? response.Data : [];
        } else if (Array.isArray(response)) {
          this.productos = response;
        } else {
          this.productos = [];
        }
        
        this.productosFiltrados = [...this.productos];
      },
      error: (err: any) => {
        console.error('Error al cargar productos:', err);
        this.productos = [];
        this.productosFiltrados = [];
        this.mostrarMensaje('Error al cargar productos', 'error');
      }
    });
  }

  filtrarProductos() {
    const termino = this.terminoBusqueda.toLowerCase().trim();
    
    if (!termino) {
      this.productosFiltrados = [...this.productos];
      return;
    }

    this.productosFiltrados = this.productos.filter(producto => 
      producto.nombre.toLowerCase().includes(termino) ||
      producto.categoria.toLowerCase().includes(termino) ||
      (producto.descripcion && producto.descripcion.toLowerCase().includes(termino))
    );
  }

  limpiarBusqueda() {
    this.terminoBusqueda = '';
    this.filtrarProductos();
  }

  calcularTotalPrecioProveedor(): number {
    return this.productosFiltrados.reduce((total, producto) => 
      total + (producto.precioProveedor * producto.stock), 0
    );
  }

  calcularTotalPrecioPublico(): number {
    return this.productosFiltrados.reduce((total, producto) => 
      total + (producto.precioPublico * producto.stock), 0
    );
  }

  calcularTotalGanancia(): number {
    return this.productosFiltrados.reduce((total, producto) => {
      const ganancia = (producto.precioPublico - producto.precioProveedor) * producto.stock;
      return total + ganancia;
    }, 0);
  }

  calcularMargenPromedio(): number {
    if (this.productosFiltrados.length === 0) return 0;
    
    const totalMargen = this.productosFiltrados.reduce((total, producto) => {
      const margen = ((producto.precioPublico - producto.precioProveedor) / producto.precioProveedor) * 100;
      return total + margen;
    }, 0);
    
    return totalMargen / this.productosFiltrados.length;
  }

  calcularTotalStock(): number {
    return this.productosFiltrados.reduce((total, producto) => 
      total + producto.stock, 0
    );
  }

  calcularGanancia() {
    if (this.productoForm.precioProveedor > 0 && this.productoForm.precioPublico > 0) {
      this.gananciaCalculada = this.productoForm.precioPublico - this.productoForm.precioProveedor;
      this.porcentajeGanancia = (this.gananciaCalculada / this.productoForm.precioProveedor) * 100;
    } else {
      this.gananciaCalculada = null;
      this.porcentajeGanancia = 0;
    }
  }

  formularioValido(): boolean {
    return !!(
      this.productoForm.nombre &&
      this.productoForm.categoria &&
      this.productoForm.precioProveedor > 0 &&
      this.productoForm.precioPublico > 0 &&
      this.productoForm.stock >= 0
    );
  }

  guardarProducto() {
    if (!this.formularioValido()) {
      this.mostrarMensaje('Por favor completa todos los campos requeridos', 'error');
      return;
    }

    // Asegurar que precio tenga el mismo valor que precioPublico
    this.productoForm.precio = this.productoForm.precioPublico;

    if (this.productoEditando) {
      // Actualizar producto existente
      this.productoService.actualizar(this.productoEditando.id!, this.productoForm).subscribe({
        next: (response: any) => {
          // Actualizar el producto en la lista local inmediatamente
          const index = this.productos.findIndex(p => p.id === this.productoEditando!.id);
          if (index !== -1) {
            this.productos[index] = response.Data || this.productoForm;
          }
          
          this.filtrarProductos(); // Actualizar la lista filtrada
          this.mostrarMensaje('Producto actualizado exitosamente', 'success');
          this.cancelarEdicion();
        },
        error: (err: any) => {
          console.error('Error al actualizar:', err);
          this.mostrarMensaje('Error al actualizar el producto', 'error');
        }
      });
    } else {
      // Crear nuevo producto
      this.productoService.crear(this.productoForm).subscribe({
        next: (response: any) => {
          // Intentar obtener el producto desde diferentes estructuras de respuesta
          let nuevoProducto;
          if (response && response.Data) {
            nuevoProducto = response.Data;
          } else if (response && response.id) {
            nuevoProducto = response;
          } else {
            // Si no viene con ID, asignamos uno temporal y agregamos todos los campos
            nuevoProducto = { 
              ...this.productoForm, 
              id: Date.now() 
            };
          }
          
          // Agregar al inicio de la lista
          this.productos = [nuevoProducto, ...this.productos];
          this.filtrarProductos(); // Actualizar la lista filtrada
          
          // Marcar como recién agregado
          this.productoRecienAgregado = nuevoProducto.id;
          setTimeout(() => {
            this.productoRecienAgregado = null;
          }, 3000);
          
          // Limpiar formulario
          this.productoForm = this.nuevoProducto();
          this.gananciaCalculada = null;
          this.porcentajeGanancia = 0;
          
          // Scroll a la tabla
          setTimeout(() => {
            const tabla = document.querySelector('.productos-section');
            if (tabla) {
              tabla.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            
            // Recargar productos del servidor como respaldo (después de 1 segundo)
            setTimeout(() => {
              this.cargarProductos();
            }, 1000);
          }, 100);
          
          this.mostrarMensaje('Producto agregado exitosamente', 'success');
        },
        error: (err: any) => {
          console.error('Error al crear:', err);
          this.mostrarMensaje('Error al crear el producto', 'error');
        }
      });
    }
  }

  editarProducto(producto: Producto) {
    this.productoEditando = producto;
    this.productoForm = { ...producto };
    this.calcularGanancia();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion() {
    this.productoEditando = null;
    this.productoForm = this.nuevoProducto();
    this.gananciaCalculada = null;
    this.porcentajeGanancia = 0;
  }

  eliminarProducto(id: number) {
    this.productoAEliminar = id;
    this.mostrarModalConfirmacion = true;
  }

  confirmarEliminacion() {
    if (this.productoAEliminar === null) return;
    
    const id = this.productoAEliminar;
    this.mostrarModalConfirmacion = false;
    this.productoAEliminar = null;
    
    this.productoService.eliminar(id).subscribe({
      next: () => {
        console.log('✅ Producto eliminado');
        
        // Eliminar de la lista local inmediatamente
        this.productos = this.productos.filter(p => p.id !== id);
        this.filtrarProductos(); // Actualizar la lista filtrada
        
        this.mostrarMensaje('Producto eliminado exitosamente', 'success');
      },
      error: (err: any) => {
        console.error('Error al eliminar:', err);
        this.mostrarMensaje('Error al eliminar el producto', 'error');
      }
    });
  }

  cancelarEliminacion() {
    this.mostrarModalConfirmacion = false;
    this.productoAEliminar = null;
  }

  generarPDFProductos(): void {
    try {
      const fecha = new Date().toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      // Calcular totales
      const totalProductos = this.productos.length;
      const totalStock = this.productos.reduce((sum, p) => sum + (p.stock || 0), 0);
      const valorTotalStock = this.productos.reduce((sum, p) => sum + ((p.precioPublico || p.precio || 0) * (p.stock || 0)), 0);
      const gananciaTotal = this.productos.reduce((sum, p) => {
        const precioProveedor = p.precioProveedor || 0;
        const precioPublico = p.precioPublico || p.precio || 0;
        const gananciaPorUnidad = precioPublico - precioProveedor;
        const gananciaProducto = gananciaPorUnidad * (p.stock || 0);
        return sum + gananciaProducto;
      }, 0);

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
            
            /* Marca de agua CONFIDENCIAL */
            body::before {
              content: "CONFIDENCIAL";
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 120px;
              color: rgba(255, 0, 0, 0.08);
              z-index: -1;
              font-weight: bold;
            }
            
            body::after {
              content: "👑 El Rey 👑";
              position: fixed;
              top: 60%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 80px;
              color: rgba(255, 215, 0, 0.1);
              z-index: -2;
              font-weight: bold;
            }
            
            .header {
              text-align: center;
              border-bottom: 3px solid #dc3545;
              padding-bottom: 20px;
              margin-bottom: 30px;
              background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
              color: white;
              padding: 30px;
              border-radius: 10px;
            }
            
            .header h1 {
              margin: 0;
              font-size: 36px;
            }
            
            .header p {
              margin: 5px 0;
              opacity: 0.9;
            }
            
            .confidencial-banner {
              background: #dc3545;
              color: white;
              text-align: center;
              padding: 15px;
              font-weight: bold;
              font-size: 18px;
              border-radius: 8px;
              margin-bottom: 20px;
            }
            
            .resumen {
              background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
              padding: 20px;
              border-radius: 10px;
              margin-bottom: 30px;
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 15px;
            }
            
            .resumen-item {
              text-align: center;
              background: rgba(255, 255, 255, 0.95);
              padding: 15px;
              border-radius: 8px;
            }
            
            .resumen-item h3 {
              margin: 0;
              font-size: 28px;
              color: #FFA500;
            }
            
            .resumen-item p {
              margin: 5px 0 0 0;
              color: #666;
              font-size: 14px;
            }
            
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            thead {
              background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
            }
            
            th {
              padding: 12px;
              text-align: left;
              color: white;
              font-weight: bold;
            }
            
            td {
              padding: 10px 12px;
              border-bottom: 1px solid #ddd;
            }
            
            tbody tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            
            tbody tr:hover {
              background-color: #fff3cd;
            }
            
            .stock-bajo {
              background-color: #fff3cd !important;
              font-weight: bold;
            }
            
            .stock-vacio {
              background-color: #f8d7da !important;
              color: #721c24;
              font-weight: bold;
            }
            
            .categoria {
              background: #17a2b8;
              color: white;
              padding: 4px 8px;
              border-radius: 4px;
              font-size: 12px;
            }
            
            .margen {
              color: #28a745;
              font-weight: bold;
            }
            
            .confidencial-col {
              background: #ffe6e6 !important;
            }
            
            .footer {
              margin-top: 40px;
              text-align: center;
              padding-top: 20px;
              border-top: 3px solid #dc3545;
              color: #666;
              font-size: 12px;
            }
            
            .footer-confidencial {
              background: #dc3545;
              color: white;
              padding: 10px;
              border-radius: 5px;
              font-weight: bold;
              margin-top: 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🔒 DOCUMENTO CONFIDENCIAL 🔒</h1>
            <h2>👑 EL REY 👑</h2>
            <h3>Catálogo de Productos con Información Administrativa</h3>
            <p>Fecha: ${fecha}</p>
          </div>
          
          <div class="confidencial-banner">
            ⚠️ SOLO PARA USO ADMINISTRATIVO - INFORMACIÓN CONFIDENCIAL ⚠️
          </div>
          
          <div class="resumen">
            <div class="resumen-item">
              <h3>${totalProductos}</h3>
              <p>Total Productos</p>
            </div>
            <div class="resumen-item">
              <h3>${totalStock}</h3>
              <p>Unidades en Stock</p>
            </div>
            <div class="resumen-item">
              <h3>$${valorTotalStock.toFixed(2)}</h3>
              <p>Valor Total Stock</p>
            </div>
            <div class="resumen-item">
              <h3>$${gananciaTotal.toFixed(2)}</h3>
              <p>Ganancia Potencial</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th class="confidencial-col">Precio Proveedor</th>
                <th>Precio Público</th>
                <th class="confidencial-col">Ganancia/Ud</th>
                <th class="confidencial-col">Margen %</th>
                <th>Stock</th>
                <th class="confidencial-col">Ganancia Total</th>
              </tr>
            </thead>
            <tbody>
      `;

      // Agregar productos
      this.productos.forEach((p) => {
        const stockClass = p.stock === 0 ? 'stock-vacio' : (p.stock || 0) <= 5 ? 'stock-bajo' : '';
        const precioProveedor = p.precioProveedor || 0;
        const precioPublico = p.precioPublico || p.precio || 0;
        const gananciaPorUnidad = precioPublico - precioProveedor;
        const porcentajeGanancia = precioProveedor > 0 ? ((gananciaPorUnidad / precioProveedor) * 100) : 0;
        const gananciaTotal = gananciaPorUnidad * (p.stock || 0);

        htmlContent += `
          <tr class="${stockClass}">
            <td><strong>${p.nombre}</strong></td>
            <td><span class="categoria">${p.categoria || 'Sin categoría'}</span></td>
            <td class="confidencial-col">$${precioProveedor.toFixed(2)}</td>
            <td>$${precioPublico.toFixed(2)}</td>
            <td class="confidencial-col margen">$${gananciaPorUnidad.toFixed(2)}</td>
            <td class="confidencial-col margen">${porcentajeGanancia.toFixed(1)}%</td>
            <td>${p.stock || 0} uds</td>
            <td class="confidencial-col margen">$${gananciaTotal.toFixed(2)}</td>
          </tr>
        `;
      });

      htmlContent += `
            </tbody>
          </table>
          
          <div class="footer">
            <p><strong>Leyenda:</strong> Productos en rojo = Sin stock | Productos en amarillo = Stock bajo (≤5 unidades)</p>
            <p><strong>Columnas en rosa:</strong> Información confidencial (precios de proveedor, ganancias, márgenes)</p>
            <div class="footer-confidencial">
              🔒 ESTE DOCUMENTO CONTIENE INFORMACIÓN CONFIDENCIAL 🔒<br>
              NO COMPARTIR FUERA DEL PERSONAL ADMINISTRATIVO
            </div>
            <p style="margin-top: 15px;">© ${new Date().getFullYear()} El Rey 👑 - Sistema de Gestión Administrativo</p>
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
        
        this.mostrarMensaje('Reporte confidencial generado. Use "Guardar como PDF" en la ventana de impresión', 'success');
      } else {
        this.mostrarMensaje('No se pudo abrir la ventana de impresión. Verifique que no esté bloqueada por el navegador', 'error');
      }
    } catch (error) {
      console.error('Error al generar PDF:', error);
      this.mostrarMensaje('Error al generar el reporte confidencial', 'error');
    }
  }

  volver() {
    this.router.navigate(['/admin']);
  }

  mostrarMensaje(mensaje: string, tipo: 'success' | 'error' | 'warning' = 'success') {
    this.mensajeNotificacion = mensaje;
    this.tipoNotificacion = tipo;
    this.mostrarNotificacion = true;

    setTimeout(() => {
      this.mostrarNotificacion = false;
    }, 3000);
  }
}
