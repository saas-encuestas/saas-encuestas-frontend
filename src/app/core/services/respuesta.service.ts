import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { RespuestaRequest, RespuestaResponse } from '../models/respuesta.model';

@Injectable({ providedIn: 'root' })
export class RespuestaService {
  private readonly url = `${environment.apiUrl}/respuestas`;

  constructor(private http: HttpClient) {}

  getByPregunta(idPregunta: number): Observable<RespuestaResponse[]> {
    return this.http.get<RespuestaResponse[]>(`${this.url}/pregunta/${idPregunta}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  create(data: RespuestaRequest): Observable<RespuestaResponse> {
    return this.http.post<RespuestaResponse>(this.url, data).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
