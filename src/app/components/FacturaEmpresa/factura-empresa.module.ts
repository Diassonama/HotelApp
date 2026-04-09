import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FacturaEmpresaRoutingModule } from './factura-empresa-routing.module';
import { FacturaEmpresaListComponent } from './factura-empresa-list/factura-empresa-list.component';
import { FacturaEmpresaFormComponent } from './factura-empresa-form/factura-empresa-form.component';
import { FormularioModule } from '../formulario.module';
import { FacturaEmpresaDetalheListComponent } from './factura-empresa-detalhe-list/factura-empresa-detalhe-list.component';
import { FacturaEmpresaPagamentosComponent } from './factura-empresa-pagamentos/factura-empresa-pagamentos.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

// Angular Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';



@NgModule({
  declarations: [
    FacturaEmpresaListComponent,
    FacturaEmpresaFormComponent,
    FacturaEmpresaDetalheListComponent,
    FacturaEmpresaPagamentosComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    FacturaEmpresaRoutingModule,
    FormularioModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    // Angular Material
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule
  ]
})
export class FacturaEmpresaModule { }
