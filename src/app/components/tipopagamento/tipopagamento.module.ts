import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TipopagamentoRoutingModule } from './tipopagamento-routing.module';
import { TipoPagamentoListComponent } from './tipo-pagamento-list/tipo-pagamento-list.component';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [TipoPagamentoListComponent],
  imports: [
    CommonModule,
    TipopagamentoRoutingModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
  ]
})
export class TipopagamentoModule { }
