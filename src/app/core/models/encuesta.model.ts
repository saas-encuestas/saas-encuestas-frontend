export interface EncuestaRequest {
  titulo: string;
  descripcion?: string;
  idUsuario: number;
}

export interface EncuestaResponse {
  idEncuesta: number;
  titulo: string;
  descripcion: string;
  idUsuario: number;
  nombreUsuario: string;
}
