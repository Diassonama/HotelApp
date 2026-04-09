import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private toastr: ToastrService) {}

  showWarning(message: string): void {
    this.toastr.warning(message);
  }

  showError(message: string): void {
    this.toastr.error(message);
  }
  showSuccess(message: string): void {
    this.toastr.success(message);
  }
  showInfo(message: string): void {
    this.toastr.info(message);
  }
  show(message: string): void {
    this.toastr.show(message);
  }
}
