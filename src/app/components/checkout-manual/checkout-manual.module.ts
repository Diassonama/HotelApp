import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CheckoutManualComponent } from './checkout-manual.component';
import { CheckoutManualRoutingModule } from './checkout-manual-routing.module';

@NgModule({
  declarations: [
    CheckoutManualComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    CheckoutManualRoutingModule
  ],
  exports: [
    CheckoutManualComponent
  ]
})
export class CheckoutManualModule { }
