export interface RespuestaRequest {
  idPregunta: number;
  idUsuario?: number;
  textoRespuesta?: string;
  valorOpcion?: number;
}

export interface RespuestaResponse {
  idRespuesta: number;
  idPregunta: number;
  idUsuario: number;
  textoRespuesta: string;
  valorOpcion: number;
}
