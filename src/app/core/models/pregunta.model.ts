export interface PreguntaRequest {
  idEncuesta: number;
  textoPregunta: string;
  tipo: string;
}

export interface PreguntaResponse {
  idPregunta: number;
  idEncuesta: number;
  textoPregunta: string;
  tipo: string;
}
