export interface Venta {
  id?: number;
  productoId: number;
  productoNombre?: string;
  cantidad: number;
  precioUnitario?: number;
  total?: number;
  clienteNombre?: string;
  notas?: string;
  fechaVenta?: Date;
}

export interface ApiResponse<T> {
  Meta: {
    Status: string;
  };
  Data: T;
}
