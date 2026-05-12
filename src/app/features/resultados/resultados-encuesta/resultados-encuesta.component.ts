import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, switchMap, map, of } from 'rxjs';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { EncuestaService } from '../../../core/services/encuesta.service';
import { PreguntaService } from '../../../core/services/pregunta.service';
import { RespuestaService } from '../../../core/services/respuesta.service';
import { EncuestaResponse } from '../../../core/models/encuesta.model';
import { PreguntaResponse } from '../../../core/models/pregunta.model';
import { RespuestaResponse } from '../../../core/models/respuesta.model';

interface ResultadoPregunta {
  pregunta: PreguntaResponse;
  esTexto: boolean;
  textos: string[];
  hasData: boolean;
  chartType: string;
  chartData: ChartConfiguration['data'];
  chartOptions: ChartConfiguration['options'];
}

@Component({
  selector: 'app-resultados-encuesta',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './resultados-encuesta.component.html',
  styleUrl: './resultados-encuesta.component.css'
})
export class ResultadosEncuestaComponent implements OnInit {
  encuesta = signal<EncuestaResponse | null>(null);
  resultados = signal<ResultadoPregunta[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  private readonly barOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };

  private readonly pieOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };

  private readonly opcionesMultipleLabels: Record<number, string> = {
    1: 'Nunca', 2: 'A veces', 3: 'Frecuentemente', 4: 'Siempre'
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
    }).pipe(
      switchMap(({ encuesta, preguntas }) => {
        this.encuesta.set(encuesta);
        if (preguntas.length === 0) return of([]);
        return forkJoin(
          preguntas.map(p =>
            this.respuestaService.getByPregunta(p.idPregunta).pipe(
              map(respuestas => ({ pregunta: p, respuestas }))
            )
          )
        );
      })
    ).subscribe({
      next: items => {
        this.resultados.set(items.map(({ pregunta, respuestas }) =>
          this.buildResultado(pregunta, respuestas)
        ));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los resultados.');
        this.loading.set(false);
      }
    });
  }

  volverAEncuestas(): void {
    this.router.navigate(['/encuestas']);
  }

  private buildResultado(pregunta: PreguntaResponse, respuestas: RespuestaResponse[]): ResultadoPregunta {
    if (pregunta.tipo === 'texto') {
      return {
        pregunta,
        esTexto: true,
        hasData: false,
        textos: respuestas.map(r => r.textoRespuesta).filter(t => t?.trim()),
        chartType: 'bar',
        chartData: { labels: [], datasets: [] },
        chartOptions: this.barOptions
      };
    }

    if (pregunta.tipo === 'escala') {
      const counts = [1, 2, 3, 4, 5].map(v =>
        respuestas.filter(r => r.valorOpcion === v).length
      );
      return {
        pregunta,
        esTexto: false,
        hasData: counts.some(c => c > 0),
        textos: [],
        chartType: 'bar',
        chartData: {
          labels: ['1', '2', '3', '4', '5'],
          datasets: [{
            label: 'Respuestas',
            data: counts,
            backgroundColor: ['#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5'],
            borderRadius: 6
          }]
        },
        chartOptions: this.barOptions
      };
    }

    // opcion_multiple
    const counts = [1, 2, 3, 4].map(v =>
      respuestas.filter(r => r.valorOpcion === v).length
    );
    return {
      pregunta,
      esTexto: false,
      hasData: counts.some(c => c > 0),
      textos: [],
      chartType: 'pie',
      chartData: {
        labels: Object.values(this.opcionesMultipleLabels),
        datasets: [{
          data: counts,
          backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#f43f5e']
        }]
      },
      chartOptions: this.pieOptions
    };
  }
}
