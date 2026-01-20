import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { AdminLoginModalComponent } from './components/admin/admin-login-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, AdminLoginModalComponent],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark" style="background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);">
      <div class="container-fluid">
        <a class="navbar-brand d-flex align-items-center" href="#">
          <span style="font-size: 2rem; margin-right: 0.5rem;">👑</span>
          <span style="color: #1a1a1a; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);">El Reŷ 👑</span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link text-dark fw-semibold" routerLink="/productos" routerLinkActive="active">
                <i class="bi bi-box-seam"></i> Productos
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link text-dark fw-semibold" routerLink="/deudores" routerLinkActive="active">
                <i class="bi bi-people"></i> Deudores
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link text-dark fw-semibold" routerLink="/ventas" routerLinkActive="active">
                <i class="bi bi-cart-check"></i> Ventas
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link text-dark fw-semibold" routerLink="/reportes" routerLinkActive="active">
                <i class="bi bi-graph-up"></i> Reportes
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link text-dark fw-semibold" routerLink="/stock" routerLinkActive="active">
                <i class="bi bi-clipboard-check"></i> Stock
              </a>
            </li>
          </ul>
          <ul class="navbar-nav ms-auto">
            <li class="nav-item" *ngIf="!isAdmin()">
              <a class="nav-link text-dark fw-semibold admin-link" (click)="showLoginModal()">
                <i class="bi bi-shield-lock"></i> Admin
              </a>
            </li>
            <li class="nav-item" *ngIf="isAdmin()">
              <a class="nav-link text-dark fw-semibold" routerLink="/admin" routerLinkActive="active">
                <i class="bi bi-shield-check"></i> Panel Admin
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <app-admin-login-modal 
      *ngIf="showModal"
      (closeModal)="closeLoginModal()"
      (loginSuccess)="onLoginSuccess()">
    </app-admin-login-modal>

    <div class="container-fluid mt-4">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .navbar-brand {
      font-weight: bold;
      font-size: 1.8rem;
      display: flex;
      align-items: center;
    }
    .nav-link {
      transition: all 0.3s;
      position: relative;
      padding: 0.5rem 1rem !important;
    }
    .nav-link:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.2);
      border-radius: 5px;
    }
    .nav-link.active {
      font-weight: bold;
      background: rgba(26, 26, 26, 0.2);
      border-radius: 5px;
      border-bottom: 3px solid #1a1a1a;
    }
    .admin-link {
      cursor: pointer;
    }
    .admin-link:hover {
      background: rgba(220, 53, 69, 0.2) !important;
    }
  `]
})
export class AppComponent {
  title = 'El Reŷ 👑 - Sistema de Gestión';
  showModal = false;

  constructor(private authService: AuthService) {}

  showLoginModal() {
    this.showModal = true;
  }

  closeLoginModal() {
    this.showModal = false;
  }

  onLoginSuccess() {
    this.showModal = false;
    // Opcional: navegar al panel de admin después del login
    window.location.href = '/admin';
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }
}
