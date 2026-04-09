import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProdutosRoutingModule } from './produtos-routing.module';
import { ProdutoGridviewComponent } from './produto-gridview/produto-gridview.component';
import { FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { FormularioModule } from '../formulario.module';



@NgModule({
  declarations: [ProdutoGridviewComponent, ],
  imports: [
    ProdutosRoutingModule,
    FormsModule,
    FormularioModule,
   // NgbModule,
  //  SharedModule,
  ],
//  entryComponents:[],
  schemas:[CUSTOM_ELEMENTS_SCHEMA]
})
export class ProdutosModule { }
