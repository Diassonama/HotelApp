import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { CaixaService } from '../../core/services/caixa.service';
import { AuthService } from '../../core/services';

@Component({
  selector: 'app-abertura-caixa',
  templateUrl: './abertura-caixa.component.html',
  styleUrls: ['./abertura-caixa.component.scss']
})
export class AberturaCaixaComponent implements OnInit, OnDestroy {
  caixaForm!: FormGroup;
  loading = false;
  usuarioId: string = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private caixaService: CaixaService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.usuarioId = this.authService.getUserId() || '';
    this.initForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    const dataAtual = new Date().toISOString().split('T')[0];

    this.caixaForm = this.fb.group({
      dataAbertura: [dataAtual, Validators.required],
      SaldoInicial: [0, [Validators.required, Validators.min(0)]],
      observacao: [''],
      utilizadorId: [this.usuarioId, Validators.required]
    });
  }

  onSubmit(): void {
    if (this.caixaForm.invalid) {
      Object.keys(this.caixaForm.controls).forEach(key => {
        this.caixaForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.caixaForm.value;
    const request = {
      dataAbertura: formValue.dataAbertura,
      SaldoInicial: parseFloat(formValue.SaldoInicial),
      observacao: formValue.observacao || '',
      utilizadorId: formValue.utilizadorId
    };

    this.loading = true;
    this.caixaService.abrirCaixa(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.loading = false;
          Swal.fire({
            icon: 'success',
            title: 'Sucesso!',
            text: 'Caixa aberto com sucesso',
            confirmButtonText: 'OK'
          }).then(() => {
            this.activeModal.close(response);
          });
        },
        error: (error) => {
          this.loading = false;
          console.error('Erro ao abrir caixa:', error);
          Swal.fire({
            icon: 'error',
            title: 'Erro!',
            text: error.error?.message || 'Não foi possível abrir o caixa',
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
      currency: 'AOA'
    }).format(value);
  }
}
