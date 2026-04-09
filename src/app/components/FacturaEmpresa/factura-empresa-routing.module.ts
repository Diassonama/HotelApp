import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FacturaEmpresaListComponent } from './factura-empresa-list/factura-empresa-list.component';
import { FacturaEmpresaDetalheListComponent } from './factura-empresa-detalhe-list/factura-empresa-detalhe-list.component';
import { FacturaEmpresaPagamentosComponent } from './factura-empresa-pagamentos/factura-empresa-pagamentos.component';

/* const routes: Routes = [
  {path:'', component: FacturaEmpresaListComponent, data: { breadcrumb: "Factura Empresa" }},
  { path: ':id', component: FacturaEmpresaDetalheListComponent, data: { breadcrumb: "Detalhe da factura" }},
  {path:'Factura', component: FacturaEmpresaDetalheListComponent, data: { breadcrumb: "Pagamento de Factura" }}
]; */
const routes: Routes = [
  { path: '', component: FacturaEmpresaListComponent, data: { breadcrumb: "Factura Empresa" }},
  { path: 'Factura/:id', component: FacturaEmpresaPagamentosComponent, data: { breadcrumb: "Pagamento de Factura" }},
  { path: ':id', component: FacturaEmpresaDetalheListComponent, data: { breadcrumb: "Detalhe da factura" }}
];
@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ]
})
export class FacturaEmpresaRoutingModule { }
