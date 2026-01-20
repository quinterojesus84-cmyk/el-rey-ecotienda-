export interface Producto {
  id?: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  precioProveedor?: number;
  precioPublico?: number;
  stock: number;
  categoria?: string;
  fechaCreacion?: Date;
  fechaActualizacion?: Date;
}
