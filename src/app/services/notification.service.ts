import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationCount = 0;

  constructor() { }

  mostrarExito(mensaje: string): void {
    this.mostrarNotificacion(mensaje, 'success');
  }

  mostrarError(mensaje: string): void {
    this.mostrarNotificacion(mensaje, 'error');
  }

  mostrarAdvertencia(mensaje: string): void {
    this.mostrarNotificacion(mensaje, 'warning');
  }

  mostrarInfo(mensaje: string): void {
    this.mostrarNotificacion(mensaje, 'info');
  }

  private mostrarNotificacion(mensaje: string, tipo: 'success' | 'error' | 'warning' | 'info'): void {
    // Crear el contenedor de notificación
    const notification = document.createElement('div');
    notification.className = `custom-notification ${tipo}`;
    
    // Calcular posición según el número de notificaciones activas
    const topPosition = 20 + (this.notificationCount * 80);
    notification.style.top = `${topPosition}px`;
    this.notificationCount++;
    
    // Icono según el tipo
    let icono = '';
    switch(tipo) {
      case 'success':
        icono = '✓';
        break;
      case 'error':
        icono = '✕';
        break;
      case 'warning':
        icono = '⚠';
        break;
      case 'info':
        icono = 'ℹ';
        break;
    }
    
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">${icono}</span>
        <span class="notification-message">${mensaje}</span>
      </div>
    `;
    
    // Agregar al body
    document.body.appendChild(notification);
    
    // Mostrar con animación
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(notification);
        this.notificationCount--;
      }, 300);
    }, 3500);
  }

  confirmar(mensaje: string): Promise<boolean> {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'custom-modal';
      modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
          <div class="modal-header">
            <h5>Confirmación</h5>
          </div>
          <div class="modal-body">
            <p>${mensaje}</p>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel">Cancelar</button>
            <button class="btn-confirm">Aceptar</button>
          </div>
        </div>
      `;
      
      document.body.appendChild(modal);
      
      setTimeout(() => {
        modal.classList.add('show');
      }, 10);
      
      const btnCancel = modal.querySelector('.btn-cancel');
      const btnConfirm = modal.querySelector('.btn-confirm');
      
      const closeModal = (result: boolean) => {
        modal.classList.remove('show');
        setTimeout(() => {
          document.body.removeChild(modal);
          resolve(result);
        }, 300);
      };
      
      btnCancel?.addEventListener('click', () => closeModal(false));
      btnConfirm?.addEventListener('click', () => closeModal(true));
      modal.querySelector('.modal-overlay')?.addEventListener('click', () => closeModal(false));
    });
  }

  solicitarCantidad(mensaje: string, maxCantidad: number): Promise<number | null> {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'custom-modal';
      modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
          <div class="modal-header">
            <h5>Cancelar Ventas</h5>
          </div>
          <div class="modal-body">
            <p>${mensaje}</p>
            <div style="margin-top: 15px;">
              <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #333;">
                Cantidad a cancelar:
              </label>
              <input type="number" 
                     id="cantidad-input" 
                     class="cantidad-input" 
                     min="1" 
                     max="${maxCantidad}" 
                     value="1"
                     style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 6px; font-size: 16px;">
              <small style="display: block; margin-top: 5px; color: #666;">
                Máximo: ${maxCantidad} venta(s)
              </small>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel">Cancelar</button>
            <button class="btn-confirm">Aceptar</button>
          </div>
        </div>
      `;
      
      document.body.appendChild(modal);
      
      setTimeout(() => {
        modal.classList.add('show');
        const input = modal.querySelector('#cantidad-input') as HTMLInputElement;
        input?.focus();
      }, 10);
      
      const btnCancel = modal.querySelector('.btn-cancel');
      const btnConfirm = modal.querySelector('.btn-confirm');
      const input = modal.querySelector('#cantidad-input') as HTMLInputElement;
      
      const closeModal = (cantidad: number | null) => {
        modal.classList.remove('show');
        setTimeout(() => {
          document.body.removeChild(modal);
          resolve(cantidad);
        }, 300);
      };
      
      btnCancel?.addEventListener('click', () => closeModal(null));
      btnConfirm?.addEventListener('click', () => {
        const valor = parseInt(input.value);
        if (valor > 0 && valor <= maxCantidad) {
          closeModal(valor);
        } else {
          this.mostrarAdvertencia(`Ingrese un valor entre 1 y ${maxCantidad}`);
        }
      });
      
      input?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const valor = parseInt(input.value);
          if (valor > 0 && valor <= maxCantidad) {
            closeModal(valor);
          } else {
            this.mostrarAdvertencia(`Ingrese un valor entre 1 y ${maxCantidad}`);
          }
        }
      });
      
      modal.querySelector('.modal-overlay')?.addEventListener('click', () => closeModal(null));
    });
  }
}
