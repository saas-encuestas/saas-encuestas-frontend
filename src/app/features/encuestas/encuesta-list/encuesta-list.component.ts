import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EncuestaService } from '../../../core/services/encuesta.service';
import { EncuestaResponse } from '../../../core/models/encuesta.model';

@Component({
  selector: 'app-encuesta-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './encuesta-list.component.html',
  styleUrl: './encuesta-list.component.css'
})
export class EncuestaListComponent implements OnInit {
  encuestas = signal<EncuestaResponse[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private encuestaService: EncuestaService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.encuestaService.getAll().subscribe({
      next: data => {
        this.encuestas.set(data ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las encuestas. Intenta de nuevo más tarde.');
        this.loading.set(false);
      }
    });
  }

  responder(idEncuesta: number): void {
    this.router.navigate(['/responder', idEncuesta]);
  }

  verResultados(idEncuesta: number): void {
    this.router.navigate(['/resultados', idEncuesta]);
  }
}
