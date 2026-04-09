import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { CheckinService } from '../../core/services';
import { HotelEventsService } from '../../core/services/hotel-events.service';

@Component({
  selector: 'app-checkout-manual',
  templateUrl: './checkout-manual.component.html',
  styleUrls: ['./checkout-manual.component.scss']
})
export class CheckoutManualComponent implements OnInit, OnDestroy {
  checkoutForm: FormGroup;
  loading = false;
  checkinId: number = 0;
  checkinData: any = null;
  private destroy$ = new Subject<void>();

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private checkinService: CheckinService,
    private hotelEvents: HotelEventsService
  ) {
    this.checkoutForm = this.fb.group({
      checkinId: [0, Validators.required],
      Data: [new Date().toISOString().split('T')[0], Validators.required]
    });
  }

  ngOnInit(): void {
    // Definir data padrão como hoje
    const hoje = new Date().toISOString().split('T')[0];

    this.checkoutForm.patchValue({
      checkinId: this.checkinId,
      Data: hoje
    });

    // Carregar dados do checkin se ID foi fornecido
    if (this.checkinId > 0) {
      this.carregarDadosCheckin();
    }
  }  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarDadosCheckin(): void {
    this.loading = true;
    this.checkinService.loadById(this.checkinId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.checkinData = response;
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao carregar dados do checkin:', error);
          this.loading = false;
          Swal.fire({
            icon: 'error',
            title: 'Erro!',
            text: 'Não foi possível carregar os dados do check-in',
            confirmButtonText: 'OK'
          });
        }
      });
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      Object.keys(this.checkoutForm.controls).forEach(key => {
        this.checkoutForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.processarCheckout();
  }  processarCheckout(): void {
    this.loading = true;
    const formValue = this.checkoutForm.value;

    // Validar a data
    const Data = formValue.Data;

    if (!Data) {
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Data de check-out é obrigatória',
        confirmButtonText: 'OK'
      });
      this.loading = false;
      return;
    }

    // Manter formato YYYY-MM-DD
    const request = {
      checkinId: parseInt(formValue.checkinId),
      Data: Data
    };    this.checkinService.checkoutManual(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.loading = false;
          Swal.fire({
            icon: 'success',
            title: 'Sucesso!',
            text: 'Check-out realizado com sucesso',
            confirmButtonText: 'OK'
          }).then(() => {
            this.hotelEvents.emit('CHECKOUT', response);
            localStorage.setItem('hotel_apartment_update', JSON.stringify({ type: 'CHECKOUT', timestamp: Date.now() }));
            setTimeout(() => localStorage.removeItem('hotel_apartment_update'), 1000);
            this.activeModal.close(response);
          });
        },
        error: (error) => {
          this.loading = false;
          console.error('Erro ao realizar checkout:', error);
          Swal.fire({
            icon: 'error',
            title: 'Erro!',
            text: error.error?.message || 'Não foi possível realizar o check-out',
            confirmButtonText: 'OK'
          });
        }
      });
  }

  fechar(): void {
    this.activeModal.dismiss('cancel');
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 2
    }).format(value);
  }

  formatDate(date: string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('pt-AO');
  }
}
