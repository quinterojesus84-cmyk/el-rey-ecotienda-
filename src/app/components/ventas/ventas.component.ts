import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../../services/venta.service';
import { ProductoService } from '../../services/producto.service';
import { NotificationService } from '../../services/notification.service';
import { Venta } from '../../models/venta.model';
import { Producto } from '../../models/producto.model';

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
  subtotal: number;
}

interface VentaAgrupada {
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
  ventas: Venta[]; // Array de ventas individuales
}

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventas.component.html',
  styleUrls: ['./ventas.component.scss']
})
export class VentasComponent implements OnInit {
  ventas: Venta[] = [];
  ventasAgrupadas: VentaAgrupada[] = [];
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  mostrarFormulario = false;
  totalDelDia = 0;

  // Carrito de compras
  carrito: ItemCarrito[] = [];
  totalAPagar = 0;
  
  // Búsqueda de producto
  busquedaProducto = '';
  cantidadAAgregar = 1;

  // Calculadora de cambio
  pagoCliente = 0;
  cambio = 0;

  constructor(
    private ventaService: VentaService,
    private productoService: ProductoService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cargarVentas();
    this.cargarProductos();
    this.cargarTotalDelDia();
  }

  cargarVentas(): void {
    this.ventaService.obtenerTodas().subscribe({
      next: (response: any) => {
        this.ventas = response.Data.ventas;
        this.agruparVentas();
      },
      error: (error: any) => {
        console.error('Error al cargar ventas:', error);
      }
    });
  }

  agruparVentas(): void {
    const ventasMap = new Map<number, VentaAgrupada>();

    this.ventas.forEach(venta => {
      const key = venta.productoId;
      
      if (ventasMap.has(key)) {
        const ventaExistente = ventasMap.get(key)!;
        ventaExistente.cantidad += venta.cantidad;
        ventaExistente.total += venta.total || 0;
        ventaExistente.ventas.push(venta);
      } else {
        ventasMap.set(key, {
          productoId: venta.productoId,
          productoNombre: venta.productoNombre || 'Producto desconocido',
          cantidad: venta.cantidad,
          precioUnitario: venta.precioUnitario || 0,
          total: venta.total || 0,
          ventas: [venta]
        });
      }
    });

    this.ventasAgrupadas = Array.from(ventasMap.values());
  }

  cargarProductos(): void {
    this.productoService.obtenerTodos().subscribe({
      next: (data: any) => {
        this.productos = data;
        this.productosFiltrados = data;
      },
      error: (error: any) => {
        console.error('Error al cargar productos:', error);
      }
    });
  }

  buscarProducto(): void {
    if (!this.busquedaProducto.trim()) {
      this.productosFiltrados = this.productos;
      return;
    }

    const termino = this.busquedaProducto.toLowerCase().trim();
    this.productosFiltrados = this.productos.filter(p => 
      p.id?.toString().includes(termino) || 
      p.nombre.toLowerCase().includes(termino)
    );
  }

  agregarAlCarrito(producto: Producto): void {
    if (producto.stock < this.cantidadAAgregar) {
      this.notificationService.mostrarAdvertencia('Stock insuficiente para este producto');
      return;
    }

    // Buscar si el producto ya está en el carrito
    const itemExistente = this.carrito.find(item => item.producto.id === producto.id);

    if (itemExistente) {
      // Si existe, sumar la cantidad
      const nuevaCantidad = itemExistente.cantidad + this.cantidadAAgregar;
      if (nuevaCantidad > producto.stock) {
        this.notificationService.mostrarAdvertencia('Stock insuficiente para agregar más unidades');
        return;
      }
      itemExistente.cantidad = nuevaCantidad;
      itemExistente.subtotal = itemExistente.cantidad * producto.precio;
      this.notificationService.mostrarInfo(`Se agregaron ${this.cantidadAAgregar} unidades más de ${producto.nombre}`);
    } else {
      // Si no existe, agregarlo al carrito
      this.carrito.push({
        producto: producto,
        cantidad: this.cantidadAAgregar,
        subtotal: this.cantidadAAgregar * producto.precio
      });
      this.notificationService.mostrarExito(`${producto.nombre} agregado al carrito`);
    }

    this.calcularTotal();
    this.cantidadAAgregar = 1;
    this.busquedaProducto = '';
    this.productosFiltrados = this.productos;
  }

  eliminarDelCarrito(index: number): void {
    this.carrito.splice(index, 1);
    this.calcularTotal();
  }

  modificarCantidad(item: ItemCarrito, nuevaCantidad: number): void {
    if (nuevaCantidad < 1) {
      return;
    }
    if (nuevaCantidad > item.producto.stock) {
      this.notificationService.mostrarAdvertencia('La cantidad supera el stock disponible');
      return;
    }
    item.cantidad = nuevaCantidad;
    item.subtotal = item.cantidad * item.producto.precio;
    this.calcularTotal();
  }

  calcularTotal(): void {
    this.totalAPagar = this.carrito.reduce((total, item) => total + item.subtotal, 0);
    this.calcularCambio(); // Recalcular cambio automáticamente
  }

  cargarTotalDelDia(): void {
    this.ventaService.obtenerTotalDelDia().subscribe({
      next: (response: any) => {
        this.totalDelDia = response.Data.totalVentasDelDia;
      },
      error: (error: any) => {
        console.error('Error:', error);
      }
    });
  }

  cargarVentasDelDia(): void {
    this.ventaService.obtenerVentasDelDia().subscribe({
      next: (response: any) => {
        this.ventas = response.Data.ventasDelDia;
        this.agruparVentas();
      },
      error: (error: any) => {
        console.error('Error:', error);
      }
    });
  }

  nuevaVenta(): void {
    this.mostrarFormulario = true;
    this.carrito = [];
    this.totalAPagar = 0;
    this.busquedaProducto = '';
    this.cantidadAAgregar = 1;
    this.productosFiltrados = this.productos;
  }

  registrarVenta(): void {
    if (this.carrito.length === 0) {
      this.notificationService.mostrarAdvertencia('Agregue productos al carrito');
      return;
    }

    // Registrar cada item del carrito como una venta
    let ventasRegistradas = 0;
    let errores = 0;
    const totalVentas = this.carrito.length;

    this.carrito.forEach((item) => {
      const venta: Venta = {
        productoId: item.producto.id!,
        cantidad: item.cantidad
      };

      this.ventaService.registrar(venta).subscribe({
        next: (response: any) => {
          ventasRegistradas++;
          if (ventasRegistradas + errores === totalVentas) {
            if (errores === 0) {
              this.notificationService.mostrarExito(`Venta registrada exitosamente. Total: $${this.totalAPagar.toFixed(2)}`);
            } else {
              this.notificationService.mostrarAdvertencia(`Venta completada con ${errores} error(es)`);
            }
            this.cargarVentas();
            this.cargarTotalDelDia();
            this.cargarProductos();
            this.cancelar();
          }
        },
        error: (error: any) => {
          errores++;
          console.error('Error al registrar venta:', error);
          const mensaje = error.error?.Data?.Mensaje?.IDMensaje || 'Error al registrar un producto';
          if (errores + ventasRegistradas === totalVentas) {
            this.notificationService.mostrarError(mensaje);
            this.cargarVentas();
            this.cargarProductos();
          }
        }
      });
    });
  }

  cancelarVenta(id: number): void {
    this.notificationService.confirmar('¿Está seguro de cancelar esta venta? El stock será devuelto.')
      .then((confirmado) => {
        if (confirmado) {
          this.ventaService.cancelar(id).subscribe({
            next: (response: any) => {
              this.notificationService.mostrarExito('Venta cancelada exitosamente');
              this.cargarVentas();
              this.cargarTotalDelDia();
              this.cargarProductos();
            },
            error: (error: any) => {
              console.error('Error al cancelar:', error);
              this.notificationService.mostrarError('Error al cancelar la venta');
            }
          });
        }
      });
  }

  cancelarVentaAgrupada(ventaAgrupada: VentaAgrupada): void {
    const totalVentas = ventaAgrupada.ventas.length;
    
    this.notificationService.solicitarCantidad(
      `¿Cuántas ventas de "${ventaAgrupada.productoNombre}" desea cancelar?`,
      totalVentas
    ).then((cantidad) => {
      if (cantidad === null) {
        return; // Usuario canceló
      }

      // Tomar solo las primeras N ventas para cancelar
      const ventasACancelar = ventaAgrupada.ventas.slice(0, cantidad);
      let ventasCanceladas = 0;
      let errores = 0;

      ventasACancelar.forEach(venta => {
        this.ventaService.cancelar(venta.id!).subscribe({
          next: () => {
            ventasCanceladas++;
            if (ventasCanceladas + errores === cantidad) {
              if (errores === 0) {
                this.notificationService.mostrarExito(
                  `${cantidad} venta(s) de ${ventaAgrupada.productoNombre} cancelada(s) exitosamente`
                );
              } else {
                this.notificationService.mostrarAdvertencia(
                  `Se cancelaron ${ventasCanceladas} venta(s) con ${errores} error(es)`
                );
              }
              this.cargarVentas();
              this.cargarTotalDelDia();
              this.cargarProductos();
            }
          },
          error: (error: any) => {
            errores++;
            console.error('Error al cancelar:', error);
            if (ventasCanceladas + errores === cantidad) {
              this.notificationService.mostrarError(
                `Error al cancelar algunas ventas. Canceladas: ${ventasCanceladas}`
              );
              this.cargarVentas();
              this.cargarProductos();
            }
          }
        });
      });
    });
  }

  obtenerNombreProducto(id: number): string {
    const producto = this.productos.find(p => p.id === id);
    return producto ? producto.nombre : 'Desconocido';
  }

  obtenerStockProducto(id: number): number {
    const producto = this.productos.find(p => p.id === id);
    return producto ? producto.stock : 0;
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.carrito = [];
    this.totalAPagar = 0;
    this.busquedaProducto = '';
    this.cantidadAAgregar = 1;
    this.limpiarPago();
  }

  // ==================== CALCULADORA DE CAMBIO ====================

  calcularCambio(): void {
    this.cambio = this.pagoCliente - this.totalAPagar;
  }

  setPagoRapido(monto: number): void {
    this.pagoCliente = monto;
    this.calcularCambio();
  }

  setPagoExacto(): void {
    this.pagoCliente = this.totalAPagar;
    this.calcularCambio();
  }

  limpiarPago(): void {
    this.pagoCliente = 0;
    this.cambio = 0;
  }
}
