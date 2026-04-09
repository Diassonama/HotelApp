import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HotelNotificationsComponent } from './hotel-notifications.component';

@NgModule({
  declarations: [
    HotelNotificationsComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    HotelNotificationsComponent
  ]
})
export class HotelNotificationsModule { }
