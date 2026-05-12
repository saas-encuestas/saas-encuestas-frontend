import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { EncuestaRequest, EncuestaResponse } from '../models/encuesta.model';

@Injectable({ providedIn: 'root' })
export class EncuestaService {
  private readonly url = `${environment.apiUrl}/encuestas`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<EncuestaResponse[]> {
    return this.http.get<EncuestaResponse[]>(this.url).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getById(id: number): Observable<EncuestaResponse> {
    return this.http.get<EncuestaResponse>(`${this.url}/${id}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getByUsuario(idUsuario: number): Observable<EncuestaResponse[]> {
    return this.http.get<EncuestaResponse[]>(`${this.url}/usuario/${idUsuario}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  create(data: EncuestaRequest): Observable<EncuestaResponse> {
    return this.http.post<EncuestaResponse>(this.url, data).pipe(
      catchError(err => throwError(() => err))
    );
  }

  update(id: number, data: EncuestaRequest): Observable<EncuestaResponse> {
    return this.http.put<EncuestaResponse>(`${this.url}/${id}`, data).pipe(
      catchError(err => throwError(() => err))
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
