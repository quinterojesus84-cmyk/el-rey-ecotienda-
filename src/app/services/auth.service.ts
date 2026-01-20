import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Contraseña cifrada con SHA-256 (kopaCH8809)
  // Hash generado de forma segura - NO modificar
  private readonly ADMIN_PASSWORD_HASH = '20faf4cf573867b021fca5b47cbd992cd53679f2201f7f792dea8cbcf80be544';
  private isAdminAuthenticated = false;

  constructor() {
    // Verificar si hay sesión activa en localStorage
    const session = localStorage.getItem('adminSession');
    if (session) {
      try {
        const sessionData = JSON.parse(session);
        // Verificar si la sesión no ha expirado (24 horas)
        if (sessionData.expiry && new Date().getTime() < sessionData.expiry) {
          this.isAdminAuthenticated = true;
        } else {
          this.clearSession();
        }
      } catch (e) {
        // Sesión corrupta, limpiar
        this.clearSession();
      }
    }
  }

  /**
   * Cifra la contraseña usando SHA-256
   */
  private async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Sanitiza entrada para prevenir XSS
   */
  private sanitizeInput(input: string): string {
    return input.replace(/[<>\"'&]/g, (char) => {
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

  /**
   * Verifica la contraseña del administrador de forma segura
   */
  async login(password: string): Promise<boolean> {
    // Sanitizar entrada
    const sanitizedPassword = this.sanitizeInput(password);
    
    // Cifrar contraseña ingresada
    const hashedPassword = await this.hashPassword(sanitizedPassword);
    
    // Comparación de tiempo constante para prevenir timing attacks
    if (this.constantTimeCompare(hashedPassword, this.ADMIN_PASSWORD_HASH)) {
      this.isAdminAuthenticated = true;
      
      // Guardar sesión por 24 horas con token de seguridad
      const sessionData = {
        expiry: new Date().getTime() + (24 * 60 * 60 * 1000),
        token: await this.generateSecureToken()
      };
      localStorage.setItem('adminSession', JSON.stringify(sessionData));
      
      return true;
    }
    return false;
  }

  /**
   * Comparación de tiempo constante para prevenir timing attacks
   */
  private constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }
    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return result === 0;
  }

  /**
   * Genera un token de sesión seguro
   */
  private async generateSecureToken(): Promise<string> {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Limpia la sesión de forma segura
   */
  private clearSession(): void {
    localStorage.removeItem('adminSession');
    this.isAdminAuthenticated = false;
  }

  /**
   * Cierra la sesión de administrador
   */
  logout(): void {
    this.isAdminAuthenticated = false;
    localStorage.removeItem('adminSession');
  }

  /**
   * Verifica si el usuario está autenticado como admin
   */
  isAdmin(): boolean {
    return this.isAdminAuthenticated;
  }

  /**
   * Cambia la contraseña (solo si ya está autenticado)
   * Requiere verificar la contraseña actual de forma segura
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<boolean> {
    if (!this.isAdminAuthenticated) {
      return false;
    }
    
    // Verificar contraseña actual
    const oldHash = await this.hashPassword(this.sanitizeInput(oldPassword));
    if (!this.constantTimeCompare(oldHash, this.ADMIN_PASSWORD_HASH)) {
      return false;
    }
    
    // Sanitizar nueva contraseña
    const sanitizedNew = this.sanitizeInput(newPassword);
    
    // Validar fortaleza de nueva contraseña
    if (sanitizedNew.length < 8) {
      console.error('La contraseña debe tener al menos 8 caracteres');
      return false;
    }
    
    // En producción, esto debería guardarse en el backend
    console.warn('Contraseña cambiada exitosamente (implementar backend)');
    return true;
  }
}
