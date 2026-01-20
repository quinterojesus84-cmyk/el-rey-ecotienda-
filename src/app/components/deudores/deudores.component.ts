import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeudorService } from '../../services/deudor.service';
import { NotificationService } from '../../services/notification.service';
import { Deudor } from '../../models/deudor.model';

@Component({
  selector: 'app-deudores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './deudores.component.html',
  styleUrls: ['./deudores.component.scss']
})
export class DeudoresComponent implements OnInit {
  deudores: Deudor[] = [];
  deudoresFiltrados: Deudor[] = [];
  deudorSeleccionado: Deudor | null = null;
  modoEdicion = false;
  mostrarFormulario = false;
  busqueda = '';

  deudorNuevo: Deudor = {
    nombre: '',
    apellidos: '',
    montoDeuda: 0,
    montoPagado: 0,
    fechaDeuda: '',
    notas: ''
  };

  constructor(
    private deudorService: DeudorService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cargarDeudores();
  }

  cargarDeudores(): void {
    this.deudorService.obtenerTodos().subscribe({
      next: (data: any) => {
        this.deudores = data;
        this.filtrarDeudores();
      },
      error: (error: any) => {
        console.error('Error al cargar deudores:', error);
        this.notificationService.mostrarError('Error al cargar los deudores');
      }
    });
  }

  filtrarDeudores(): void {
    if (!this.busqueda.trim()) {
      this.deudoresFiltrados = [...this.deudores];
      return;
    }

    const termino = this.busqueda.toLowerCase();
    this.deudoresFiltrados = this.deudores.filter(deudor => 
      deudor.nombre.toLowerCase().includes(termino) ||
      deudor.apellidos.toLowerCase().includes(termino) ||
      (deudor.notas && deudor.notas.toLowerCase().includes(termino))
    );
  }

  limpiarBusqueda(): void {
    this.busqueda = '';
    this.filtrarDeudores();
  }

  nuevoDeudor(): void {
    this.modoEdicion = false;
    this.mostrarFormulario = true;
    const hoy = new Date().toISOString().split('T')[0];
    this.deudorNuevo = {
      nombre: '',
      apellidos: '',
      montoDeuda: 0,
      montoPagado: 0,
      fechaDeuda: hoy,
      notas: ''
    };
  }

  guardarDeudor(): void {
    if (this.modoEdicion && this.deudorSeleccionado) {
      this.deudorService.actualizar(this.deudorSeleccionado.id!, this.deudorNuevo).subscribe({
        next: () => {
          this.notificationService.mostrarExito('Deudor actualizado exitosamente');
          this.cargarDeudores();
          this.cancelar();
        },
        error: (error: any) => {
          console.error('Error al actualizar:', error);
          this.notificationService.mostrarError('Error al actualizar el deudor');
        }
      });
    } else {
      this.deudorService.crear(this.deudorNuevo).subscribe({
        next: () => {
          this.notificationService.mostrarExito('Deudor registrado exitosamente');
          this.cargarDeudores();
          this.cancelar();
        },
        error: (error: any) => {
          console.error('Error al crear:', error);
          this.notificationService.mostrarError('Error al registrar el deudor');
        }
      });
    }
  }

  editarDeudor(deudor: Deudor): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.deudorSeleccionado = deudor;
    this.deudorNuevo = { ...deudor };
  }

  eliminarDeudor(id: number): void {
    this.notificationService.confirmar('¿Está seguro de eliminar este deudor?')
      .then((confirmado) => {
        if (confirmado) {
          this.deudorService.eliminar(id).subscribe({
            next: () => {
              this.notificationService.mostrarExito('Deudor eliminado exitosamente');
              this.cargarDeudores();
            },
            error: (error: any) => {
              console.error('Error al eliminar:', error);
              this.notificationService.mostrarError('Error al eliminar el deudor');
            }
          });
        }
      });
  }

  buscarDeudores(): void {
    this.filtrarDeudores();
  }

  cargarConSaldo(): void {
    this.deudorService.obtenerConSaldoPendiente().subscribe({
      next: (data: any) => {
        this.deudores = data;
        this.filtrarDeudores();
      },
      error: (error: any) => {
        console.error('Error:', error);
      }
    });
  }

  calcularSaldo(deudor: Deudor): number {
    return deudor.montoDeuda - deudor.montoPagado;
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.modoEdicion = false;
    this.deudorSeleccionado = null;
    this.deudorNuevo = {
      nombre: '',
      apellidos: '',
      montoDeuda: 0,
      montoPagado: 0,
      fechaDeuda: '',
      notas: ''
    };
  }
}
