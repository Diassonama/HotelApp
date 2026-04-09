import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReservaListComponent } from './reserva-list/reserva-list.component';
import { ReservaFormComponent } from './reserva-form/reserva-form.component';
import { ReservaFormTableComponent } from './reserva-form-table/reserva-form-table.component';
import { ReservaCalendarComponent } from './reserva-calendar/reserva-calendar.component';

const routes: Routes = [
  { path: '', component: ReservaListComponent },
  { path: 'lista', component: ReservaListComponent },
  { path: 'calendar', component: ReservaCalendarComponent },
  { path: 'calendario', component: ReservaCalendarComponent },
  { path: 'form', component: ReservaFormComponent },
  { path: 'form/add', component: ReservaFormComponent },
  { path: 'form/:id', component: ReservaFormComponent },
  { path: 'form-table', component: ReservaFormTableComponent },
  { path: 'form-table/add', component: ReservaFormTableComponent },
  { path: 'form-table/:id', component: ReservaFormTableComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReservaRoutingModule { }


/* const routes: Routes = [
  { path: '', component: FacturaEmpresaListComponent, data: { breadcrumb: "Factura Empresa" }},
  { path: 'Factura/:id', component: FacturaEmpresaPagamentosComponent, data: { breadcrumb: "Pagamento de Factura" }},
  { path: ':id', component: FacturaEmpresaDetalheListComponent, data: { breadcrumb: "Detalhe da factura" }}
]; */
