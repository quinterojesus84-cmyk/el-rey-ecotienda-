import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { NotificationService } from '../../services/notification.service';
import { Producto } from '../../models/producto.model';

interface ProductoPedido {
  producto: Producto;
  cantidadAPedir: number;
  seleccionado: boolean;
}

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock.component.html',
  styleUrls: ['./stock.component.scss']
})
export class StockComponent implements OnInit {
  productos: Producto[] = [];
  productosPedido: ProductoPedido[] = [];
  productosPedidoFiltrados: ProductoPedido[] = [];
  terminoBusqueda: string = '';
  stockMinimo: number = 10;
  mostrarSoloBajoStock: boolean = false;

  // Resumen
  totalProductos: number = 0;
  productosConBajoStock: number = 0;
  valorTotalInventario: number = 0;

  private readonly STORAGE_KEY = 'elrey_stock_minimo';

  constructor(
    private productoService: ProductoService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cargarStockMinimoGuardado();
    this.cargarProductos();
  }

  cargarStockMinimoGuardado(): void {
    const stockGuardado = localStorage.getItem(this.STORAGE_KEY);
    if (stockGuardado) {
      const valor = parseInt(stockGuardado, 10);
      if (!isNaN(valor) && valor > 0) {
        this.stockMinimo = valor;
      }
    }
  }

  guardarStockMinimo(): void {
    localStorage.setItem(this.STORAGE_KEY, this.stockMinimo.toString());
  }

  cargarProductos(): void {
    this.productoService.obtenerTodos().subscribe({
      next: (data: Producto[]) => {
        this.productos = data;
        this.calcularResumen();
        this.inicializarPedidos();
      },
      error: (error: any) => {
        console.error('Error al cargar productos:', error);
        this.notificationService.mostrarError('Error al cargar los productos');
      }
    });
  }

  inicializarPedidos(): void {
    this.productosPedido = this.productos.map(producto => ({
      producto: producto,
      cantidadAPedir: this.calcularCantidadSugerida(producto),
      seleccionado: producto.stock <= this.stockMinimo
    }));
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    let resultados = [...this.productosPedido];

    // Aplicar búsqueda
    if (this.terminoBusqueda.trim()) {
      const termino = this.terminoBusqueda.toLowerCase();
      resultados = resultados.filter(p => 
        p.producto.nombre.toLowerCase().includes(termino) ||
        (p.producto.categoria && p.producto.categoria.toLowerCase().includes(termino))
      );
    }

    // Aplicar filtro de bajo stock
    if (this.mostrarSoloBajoStock) {
      resultados = resultados.filter(p => p.producto.stock <= this.stockMinimo);
    }

    this.productosPedidoFiltrados = resultados;
  }

  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.aplicarFiltros();
  }

  calcularCantidadSugerida(producto: Producto): number {
    if (producto.stock <= this.stockMinimo) {
      return Math.max(20, this.stockMinimo * 2 - producto.stock);
    }
    return 0;
  }

  calcularResumen(): void {
    this.totalProductos = this.productos.length;
    this.productosConBajoStock = this.productos.filter(p => p.stock <= this.stockMinimo).length;
    this.valorTotalInventario = this.productos.reduce((sum, p) => sum + (p.precio * p.stock), 0);
  }

  get productosFiltrados(): ProductoPedido[] {
    return this.productosPedidoFiltrados;
  }

  toggleSeleccion(productoPedido: ProductoPedido): void {
    productoPedido.seleccionado = !productoPedido.seleccionado;
  }

  seleccionarTodosBajoStock(): void {
    this.productosPedido.forEach(p => {
      if (p.producto.stock <= this.stockMinimo) {
        p.seleccionado = true;
        if (p.cantidadAPedir === 0) {
          p.cantidadAPedir = this.calcularCantidadSugerida(p.producto);
        }
      }
    });
    this.notificationService.mostrarInfo('Productos con bajo stock seleccionados');
  }

  deseleccionarTodos(): void {
    this.productosPedido.forEach(p => p.seleccionado = false);
    this.notificationService.mostrarInfo('Todos los productos deseleccionados');
  }

  generarOrdenPedido(): void {
    const productosSeleccionados = this.productosPedido.filter(p => p.seleccionado && p.cantidadAPedir > 0);
    
    if (productosSeleccionados.length === 0) {
      this.notificationService.mostrarAdvertencia('Seleccione al menos un producto para generar la orden');
      return;
    }

    this.generarPDF(productosSeleccionados);
  }

  generarPDF(productos: ProductoPedido[]): void {
    try {
      // Crear contenido HTML para el PDF
      const fecha = new Date().toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      let totalCosto = 0;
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
              content: "El Reŷ 👑";
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 150px;
              font-weight: bold;
              color: rgba(255, 193, 7, 0.05);
              z-index: -1;
              pointer-events: none;
              white-space: nowrap;
            }
            
            body::after {
              content: "ORDEN DE PEDIDO";
              position: fixed;
              bottom: 50%;
              left: 50%;
              transform: translate(-50%, 250px) rotate(-45deg);
              font-size: 70px;
              font-weight: bold;
              color: rgba(255, 193, 7, 0.04);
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
            .stock-badge {
              background-color: #ffc107;
              color: white;
              padding: 3px 8px;
              border-radius: 4px;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🛒 ORDEN DE PEDIDO</h1>
            <p><strong>El Reŷ 👑</strong></p>
            <p>Fecha: ${fecha}</p>
          </div>
          
          <div class="info-box">
            <p><strong>Total de Productos a Pedir:</strong> ${productos.length}</p>
            <p><strong>Total de Unidades:</strong> ${productos.reduce((sum, p) => sum + p.cantidadAPedir, 0)}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Producto</th>
                <th>Cantidad a Pedir</th>
                <th>Stock Actual</th>
                <th>Precio Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
      `;

      productos.forEach((p, index) => {
        const subtotal = p.cantidadAPedir * p.producto.precio;
        totalCosto += subtotal;
        
        htmlContent += `
              <tr>
                <td>${index + 1}</td>
                <td><strong>${p.producto.nombre}</strong></td>
                <td><strong>${p.cantidadAPedir}</strong></td>
                <td><span class="stock-badge">${p.producto.stock}</span></td>
                <td>$${p.producto.precio.toFixed(2)}</td>
                <td>$${subtotal.toFixed(2)}</td>
              </tr>
        `;
      });

      htmlContent += `
            </tbody>
            <tfoot>
              <tr class="total-row">
                <td colspan="5" style="text-align: right;">TOTAL ESTIMADO:</td>
                <td>$${totalCosto.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
          
          <div class="footer">
            <p>Este documento es una orden de pedido generada automáticamente por el sistema de gestión de inventario.</p>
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
        
        this.notificationService.mostrarExito('Orden de pedido generada. Use "Guardar como PDF" en la ventana de impresión');
      } else {
        this.notificationService.mostrarError('No se pudo abrir la ventana de impresión. Verifique que no esté bloqueada por el navegador');
      }
    } catch (error) {
      console.error('Error al generar PDF:', error);
      this.notificationService.mostrarError('Error al generar la orden de pedido');
    }
  }

  imprimirInventario(): void {
    window.print();
  }

  exportarListaPedido(): void {
    this.notificationService.mostrarInfo('Funcionalidad de exportar en desarrollo');
  }

  cambiarStockMinimo(): void {
    this.guardarStockMinimo();
    this.calcularResumen();
    this.inicializarPedidos();
  }

  getClaseStock(stock: number): string {
    if (stock === 0) return 'bg-danger';
    if (stock <= this.stockMinimo) return 'bg-warning';
    return 'bg-success';
  }

  getIconoStock(stock: number): string {
    if (stock === 0) return 'bi-x-circle';
    if (stock <= this.stockMinimo) return 'bi-exclamation-triangle';
    return 'bi-check-circle';
  }

  get productosSeleccionadosCount(): number {
    return this.productosPedido.filter(p => p.seleccionado).length;
  }

  get unidadesAPedirTotal(): number {
    return this.productosPedido
      .filter(p => p.seleccionado)
      .reduce((sum, p) => sum + p.cantidadAPedir, 0);
  }

  get costoEstimadoTotal(): number {
    return this.productosPedido
      .filter(p => p.seleccionado)
      .reduce((sum, p) => sum + (p.cantidadAPedir * p.producto.precio), 0);
  }
}
