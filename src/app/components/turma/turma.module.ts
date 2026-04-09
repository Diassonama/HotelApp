import { CUSTOM_ELEMENTS_SCHEMA, NgModule, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TurmaRoutingModule } from './turma-routing.module';
import { FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { TurmaListComponent } from './turma-list/turma-list.component';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TurmaFormComponent } from './turma-form/turma-form.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';


@NgModule({
  declarations: [TurmaListComponent , TurmaFormComponent],
  imports: [
    CommonModule,
    TurmaRoutingModule,
    NgbModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatSelectModule,
    MatTooltipModule,
    MatIconModule,
    MatMenuModule,
    MatFormFieldModule,
    NgMultiSelectDropDownModule.forRoot()


  ],
  entryComponents: [TurmaFormComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting:  TurmaFormComponent, //   forwardRef(() => TurmaFormComponent),  // replace name as appropriate
      multi: true
    },
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting:   forwardRef(() => NgMultiSelectDropDownModule),  // replace name as appropriate
      multi: true
    }
  ]
})
export class TurmaModule { }
