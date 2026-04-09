import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConsumoHospedePageComponent } from './consumo-hospede-page.component';

const routes: Routes = [
  {
    path: '',
    component: ConsumoHospedePageComponent,
    data: { title: 'Lançamento de Consumo' }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsumoHospedeRoutingModule { }
