import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Venta, ApiResponse } from '../models/venta.model';

@Injectable({
  providedIn: 'root'
})
export class VentaService {
  private apiUrl = 'http://localhost:8090/api/v1/ventas';

  constructor(private http: HttpClient) { }

  obtenerTodas(): Observable<ApiResponse<{ ventas: Venta[], total: number }>> {
    return this.http.get<ApiResponse<{ ventas: Venta[], total: number }>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Venta> {
    return this.http.get<Venta>(`${this.apiUrl}/${id}`);
  }

  registrar(venta: Venta): Observable<ApiResponse<{ Mensaje: { IDMensaje: string }, Venta: Venta }>> {
    return this.http.post<ApiResponse<{ Mensaje: { IDMensaje: string }, Venta: Venta }>>(this.apiUrl, venta);
  }

  obtenerVentasDelDia(): Observable<ApiResponse<{ ventasDelDia: Venta[], total: number }>> {
    return this.http.get<ApiResponse<{ ventasDelDia: Venta[], total: number }>>(`${this.apiUrl}/del-dia`);
  }

  obtenerTotalDelDia(): Observable<ApiResponse<{ totalVentasDelDia: number }>> {
    return this.http.get<ApiResponse<{ totalVentasDelDia: number }>>(`${this.apiUrl}/total/del-dia`);
  }

  buscarPorCliente(nombre: string): Observable<ApiResponse<{ ventas: Venta[], total: number }>> {
    return this.http.get<ApiResponse<{ ventas: Venta[], total: number }>>(`${this.apiUrl}/cliente?nombre=${nombre}`);
  }

  buscarPorProducto(productoId: number): Observable<Venta[]> {
    return this.http.get<Venta[]>(`${this.apiUrl}/producto/${productoId}`);
  }

  cancelar(id: number): Observable<ApiResponse<{ Mensaje: { IDMensaje: string } }>> {
    return this.http.delete<ApiResponse<{ Mensaje: { IDMensaje: string } }>>(`${this.apiUrl}/${id}`);
  }

  obtenerReporte(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reporte`);
  }
}
