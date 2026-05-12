import { Routes } from '@angular/router';
import { EncuestaListComponent } from './features/encuestas/encuesta-list/encuesta-list.component';
import { ResponderEncuestaComponent } from './features/responder/responder-encuesta/responder-encuesta.component';
import { ResultadosEncuestaComponent } from './features/resultados/resultados-encuesta/resultados-encuesta.component';

export const routes: Routes = [
  { path: '', redirectTo: 'encuestas', pathMatch: 'full' },
  { path: 'encuestas', component: EncuestaListComponent },
  { path: 'responder/:idEncuesta', component: ResponderEncuestaComponent },
  { path: 'resultados/:idEncuesta', component: ResultadosEncuestaComponent }
];
