import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { PreguntaRequest, PreguntaResponse } from '../models/pregunta.model';

@Injectable({ providedIn: 'root' })
export class PreguntaService {
  private readonly url = `${environment.apiUrl}/preguntas`;

  constructor(private http: HttpClient) {}

  getByEncuesta(idEncuesta: number): Observable<PreguntaResponse[]> {
    return this.http.get<PreguntaResponse[]>(`${this.url}/encuesta/${idEncuesta}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  create(data: PreguntaRequest): Observable<PreguntaResponse> {
    return this.http.post<PreguntaResponse>(this.url, data).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
