import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { NotificationService } from '../../services/notification.service';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss']
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  productoSeleccionado: Producto | null = null;
  modoEdicion = false;
  mostrarFormulario = false;
  busqueda = '';

  productoNuevo: Producto = {
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    categoria: ''
  };

  constructor(
    private productoService: ProductoService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productoService.obtenerTodos().subscribe({
      next: (data) => {
        this.productos = data;
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.notificationService.mostrarError('Error al cargar los productos');
      }
    });
  }

  nuevoProducto(): void {
    this.modoEdicion = false;
    this.mostrarFormulario = true;
    this.productoNuevo = {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      categoria: ''
    };
  }

  guardarProducto(): void {
    // Validar campos obligatorios
    if (!this.productoNuevo.nombre || !this.productoNuevo.precio || this.productoNuevo.stock === undefined) {
      this.notificationService.mostrarAdvertencia('Complete los campos obligatorios: Nombre, Precio y Stock');
      return;
    }

    if (this.modoEdicion && this.productoSeleccionado) {
      this.productoService.actualizar(this.productoSeleccionado.id!, this.productoNuevo).subscribe({
        next: () => {
          this.notificationService.mostrarExito('Producto actualizado exitosamente');
          this.cargarProductos();
          this.cancelar();
        },
        error: (error) => {
          console.error('Error al actualizar:', error);
          this.notificationService.mostrarError('Error al actualizar el producto');
        }
      });
    } else {
      this.productoService.crear(this.productoNuevo).subscribe({
        next: () => {
          this.notificationService.mostrarExito('Producto creado exitosamente');
          this.cargarProductos();
          this.cancelar();
        },
        error: (error) => {
          console.error('Error al crear:', error);
          this.notificationService.mostrarError('Error al crear el producto');
        }
      });
    }
  }

  editarProducto(producto: Producto): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.productoSeleccionado = producto;
    this.productoNuevo = { ...producto };
  }

  eliminarProducto(id: number): void {
    this.notificationService.confirmar('¿Está seguro de eliminar este producto?')
      .then((confirmado) => {
        if (confirmado) {
          this.productoService.eliminar(id).subscribe({
            next: () => {
              this.notificationService.mostrarExito('Producto eliminado exitosamente');
              this.cargarProductos();
            },
            error: (error) => {
              console.error('Error al eliminar:', error);
              this.notificationService.mostrarError('Error al eliminar el producto');
            }
          });
        }
      });
  }

  buscarProductos(): void {
    if (this.busqueda.trim()) {
      this.productoService.buscarPorNombre(this.busqueda).subscribe({
        next: (data) => {
          this.productos = data;
        },
        error: (error) => {
          console.error('Error en la búsqueda:', error);
        }
      });
    } else {
      this.cargarProductos();
    }
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.modoEdicion = false;
    this.productoSeleccionado = null;
    this.productoNuevo = {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      categoria: ''
    };
  }
}
