import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EncuestaService } from '../../../core/services/encuesta.service';
import { PreguntaService } from '../../../core/services/pregunta.service';
import { RespuestaService } from '../../../core/services/respuesta.service';
import { EncuestaResponse } from '../../../core/models/encuesta.model';
import { PreguntaResponse } from '../../../core/models/pregunta.model';
import { RespuestaRequest } from '../../../core/models/respuesta.model';

interface RespuestaForm {
  textoRespuesta?: string;
  valorOpcion?: number;
}

@Component({
  selector: 'app-responder-encuesta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './responder-encuesta.component.html',
  styleUrl: './responder-encuesta.component.css'
})
export class ResponderEncuestaComponent implements OnInit {
  encuesta = signal<EncuestaResponse | null>(null);
  preguntas = signal<PreguntaResponse[]>([]);
  respuestas: { [idPregunta: number]: RespuestaForm } = {};

  loading = signal(true);
  enviando = signal(false);
  enviado = signal(false);
  error = signal<string | null>(null);

  readonly opcionesMultiple = [
    { valor: 1, texto: 'Nunca' },
    { valor: 2, texto: 'A veces' },
    { valor: 3, texto: 'Frecuentemente' },
    { valor: 4, texto: 'Siempre' }
  ];

  readonly escalaLabels: { [key: number]: string } = {
    1: 'Muy bajo',
    2: 'Bajo',
    3: 'Medio',
    4: 'Alto',
    5: 'Muy alto'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private encuestaService: EncuestaService,
    private preguntaService: PreguntaService,
    private respuestaService: RespuestaService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('idEncuesta'));

    forkJoin({
      encuesta: this.encuestaService.getById(id),
      preguntas: this.preguntaService.getByEncuesta(id)
    }).subscribe({
      next: ({ encuesta, preguntas }) => {
        this.encuesta.set(encuesta);
        this.preguntas.set(preguntas);
        preguntas.forEach(p => {
          this.respuestas[p.idPregunta] = p.tipo === 'escala' ? { valorOpcion: 3 } : {};
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar la encuesta.');
        this.loading.set(false);
      }
    });
  }

  enviar(): void {
    const respondidas = this.preguntas().filter(p => {
      const r = this.respuestas[p.idPregunta];
      return p.tipo === 'texto'
        ? r.textoRespuesta?.trim()
        : r.valorOpcion !== undefined;
    });

    if (respondidas.length === 0) {
      this.error.set('Debes responder al menos una pregunta.');
      return;
    }

    this.enviando.set(true);
    this.error.set(null);

    const requests = respondidas.map(p => {
      const r = this.respuestas[p.idPregunta];
      const payload: RespuestaRequest = {
        idPregunta: p.idPregunta,
        textoRespuesta: r.textoRespuesta,
        valorOpcion: r.valorOpcion
      };
      return this.respuestaService.create(payload);
    });

    forkJoin(requests).subscribe({
      next: () => {
        this.enviando.set(false);
        this.enviado.set(true);
      },
      error: () => {
        this.error.set('Error al enviar las respuestas. Intenta de nuevo.');
        this.enviando.set(false);
      }
    });
  }

  verResultados(): void {
    this.router.navigate(['/resultados', this.encuesta()?.idEncuesta]);
  }
}
