import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../../services/venta.service';
import { NotificationService } from '../../services/notification.service';
import { Venta } from '../../models/venta.model';

interface VentaPorProducto {
  productoNombre: string;
  cantidadTotal: number;
  totalVendido: number;
}

interface ResumenVentas {
  totalVentas: number;
  cantidadProductos: number;
  ventasPorProducto: VentaPorProducto[];
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reportes.component.html',
  styleUrls: ['./reportes.component.scss']
})
export class ReportesComponent implements OnInit {
  ventas: Venta[] = [];
  resumen: ResumenVentas = {
    totalVentas: 0,
    cantidadProductos: 0,
    ventasPorProducto: []
  };

  // Fechas
  fechaInicio: string = '';
  fechaFin: string = '';
  rangoSeleccionado: string = 'hoy';

  // Gráfico
  mostrarGrafico = false;

  constructor(
    private ventaService: VentaService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.inicializarFechas();
    this.cargarVentasDelDia();
  }

  inicializarFechas(): void {
    const hoy = new Date();
    this.fechaFin = this.formatearFecha(hoy);
    this.fechaInicio = this.formatearFecha(hoy);
  }

  formatearFecha(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  cambiarRango(rango: string): void {
    this.rangoSeleccionado = rango;
    const hoy = new Date();
    const inicio = new Date();

    switch (rango) {
      case 'hoy':
        this.fechaInicio = this.formatearFecha(hoy);
        this.fechaFin = this.formatearFecha(hoy);
        this.cargarVentasDelDia();
        break;
      case 'semana':
        inicio.setDate(hoy.getDate() - 7);
        this.fechaInicio = this.formatearFecha(inicio);
        this.fechaFin = this.formatearFecha(hoy);
        this.buscarPorRango();
        break;
      case 'mes':
        inicio.setMonth(hoy.getMonth() - 1);
        this.fechaInicio = this.formatearFecha(inicio);
        this.fechaFin = this.formatearFecha(hoy);
        this.buscarPorRango();
        break;
      case 'anio':
        inicio.setFullYear(hoy.getFullYear() - 1);
        this.fechaInicio = this.formatearFecha(inicio);
        this.fechaFin = this.formatearFecha(hoy);
        this.buscarPorRango();
        break;
      case 'personalizado':
        // El usuario establecerá las fechas manualmente
        break;
    }
  }

  cargarVentasDelDia(): void {
    this.ventaService.obtenerVentasDelDia().subscribe({
      next: (response: any) => {
        this.ventas = response.Data.ventasDelDia;
        this.calcularResumen();
      },
      error: (error: any) => {
        console.error('Error al cargar ventas:', error);
        this.notificationService.mostrarError('Error al cargar las ventas del día');
      }
    });
  }

  buscarPorRango(): void {
    if (!this.fechaInicio || !this.fechaFin) {
      this.notificationService.mostrarAdvertencia('Seleccione el rango de fechas');
      return;
    }

    if (new Date(this.fechaInicio) > new Date(this.fechaFin)) {
      this.notificationService.mostrarAdvertencia('La fecha de inicio debe ser menor a la fecha de fin');
      return;
    }

    // Por ahora, obtenemos todas las ventas y filtramos en el frontend
    // En producción, deberías tener un endpoint que acepte fechas
    this.ventaService.obtenerTodas().subscribe({
      next: (response: any) => {
        const todasLasVentas = response.Data.ventas;
        this.ventas = todasLasVentas.filter((venta: Venta) => {
          const fechaVenta = new Date(venta.fechaVenta!).toISOString().split('T')[0];
          return fechaVenta >= this.fechaInicio && fechaVenta <= this.fechaFin;
        });
        this.calcularResumen();
        this.notificationService.mostrarInfo(`Se encontraron ${this.ventas.length} venta(s) en el rango seleccionado`);
      },
      error: (error: any) => {
        console.error('Error:', error);
        this.notificationService.mostrarError('Error al buscar ventas');
      }
    });
  }

  calcularResumen(): void {
    const productoMap = new Map<string, VentaPorProducto>();

    this.ventas.forEach(venta => {
      const nombre = venta.productoNombre || 'Desconocido';
      
      if (productoMap.has(nombre)) {
        const producto = productoMap.get(nombre)!;
        producto.cantidadTotal += venta.cantidad;
        producto.totalVendido += venta.total || 0;
      } else {
        productoMap.set(nombre, {
          productoNombre: nombre,
          cantidadTotal: venta.cantidad,
          totalVendido: venta.total || 0
        });
      }
    });

    this.resumen.ventasPorProducto = Array.from(productoMap.values())
      .sort((a, b) => b.totalVendido - a.totalVendido);
    
    this.resumen.totalVentas = this.ventas.reduce((sum, v) => sum + (v.total || 0), 0);
    this.resumen.cantidadProductos = this.ventas.reduce((sum, v) => sum + v.cantidad, 0);
  }

  exportarPDF(): void {
    this.notificationService.mostrarInfo('Funcionalidad de exportar PDF en desarrollo');
  }

  exportarExcel(): void {
    this.notificationService.mostrarInfo('Funcionalidad de exportar Excel en desarrollo');
  }

  imprimirReporte(): void {
    window.print();
  }
}
