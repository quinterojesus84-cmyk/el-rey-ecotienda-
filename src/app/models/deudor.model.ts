export interface Deudor {
  id?: number;
  nombre: string;
  apellidos: string;
  montoDeuda: number;
  montoPagado: number;
  fechaDeuda: string;
  notas?: string;
  saldoPendiente?: number;
  fechaCreacion?: Date;
  fechaActualizacion?: Date;
}
