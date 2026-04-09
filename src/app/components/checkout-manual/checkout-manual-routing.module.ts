import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CheckoutManualComponent } from './checkout-manual.component';

const routes: Routes = [
  {
    path: '',
    component: CheckoutManualComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CheckoutManualRoutingModule { }
