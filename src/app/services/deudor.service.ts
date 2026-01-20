import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Deudor } from '../models/deudor.model';

@Injectable({
  providedIn: 'root'
})
export class DeudorService {
  private apiUrl = 'http://localhost:8090/api/v1/deudores';

  constructor(private http: HttpClient) { }

  obtenerTodos(): Observable<Deudor[]> {
    return this.http.get<Deudor[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Deudor> {
    return this.http.get<Deudor>(`${this.apiUrl}/${id}`);
  }

  crear(deudor: Deudor): Observable<Deudor> {
    return this.http.post<Deudor>(this.apiUrl, deudor);
  }

  actualizar(id: number, deudor: Deudor): Observable<Deudor> {
    return this.http.put<Deudor>(`${this.apiUrl}/${id}`, deudor);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  buscarPorNombre(nombre: string): Observable<Deudor[]> {
    return this.http.get<Deudor[]>(`${this.apiUrl}/buscar?nombre=${nombre}`);
  }

  obtenerConSaldoPendiente(): Observable<Deudor[]> {
    return this.http.get<Deudor[]>(`${this.apiUrl}/con-saldo-pendiente`);
  }
}
