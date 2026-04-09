import { TipodocFormComponent } from './tipodoc-form/tipodoc-form.component';
import { TipodocListComponent } from './tipodoc-list/tipodoc-list.component';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TipodocRoutingModule } from './tipodoc-routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared/shared.module';
import { MatFormFieldControl, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';


@NgModule({
  declarations: [TipodocListComponent, TipodocFormComponent],
  imports: [
    TipodocRoutingModule,
    NgbModule,
    FormsModule,
    SharedModule,

  ],
  entryComponents:[TipodocFormComponent],
  schemas:  [ CUSTOM_ELEMENTS_SCHEMA ],
})
export class TipodocModule { }
