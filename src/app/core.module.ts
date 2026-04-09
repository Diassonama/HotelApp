import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MaterialModule } from './material/material.module';
import { IconsModule } from './icons/icons.module';
//import { FlexLayoutModule } from '@angular/flex-layout';


const CORE_COMPONENTS = [
 /*  ConfirmationDialogComponent,
  LoadingComponent,
  MessagesComponent,
  PageNotFoundComponent,
  ToolbarComponent, */
];
const MODULES = [ IconsModule, MaterialModule, RouterModule];

@NgModule({
  declarations: [CORE_COMPONENTS],
  imports: [CommonModule, MODULES],
  exports: [CORE_COMPONENTS],

})
export class CoreModule { }
