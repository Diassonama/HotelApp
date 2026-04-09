import { Component, Inject, Injector, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TipoQuarto } from '../../../core/models/model';
import { TipoQuartoService } from '../../../core/services/tipo-quarto.service';
import { BasePage } from 'app/shared/base-page';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export interface TipoQuartoModalData {
  tipoQuarto: TipoQuarto | null;
  isEdit: boolean;
}

@Component({
  selector: 'app-tipo-quarto-modal',
  templateUrl: './tipo-quarto-modal.component.html',
  styleUrls: ['./tipo-quarto-modal.component.scss']
})
export class TipoQuartoModalComponent extends BasePage implements OnInit {
  tipoQuartoForm: FormGroup;
  isLoading = false;
  isEdit = false;
  isEditMode = false;
  salvando = false;

  constructor(
    injector: Injector,
    private fb: FormBuilder,
     public activeModal: NgbActiveModal,
    private tipoQuartoService: TipoQuartoService,
    private dialogRef: MatDialogRef<TipoQuartoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TipoQuartoModalData
  ) {
     super(injector);
    this.isEdit = data.isEdit;
    this.isEditMode = data.isEdit;
    this.tipoQuartoForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.isEdit && this.data.tipoQuarto) {
      this.tipoQuartoForm.patchValue(this.data.tipoQuarto);
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      id: [0],
      descricao: ['', [Validators.required, Validators.maxLength(100)]],
     /*  capacidade: [2, [Validators.required, Validators.min(1)]],
      descricao: [''], */
      valorDiariaSingle: [0, [Validators.required, Validators.min(0)]],
      valorDiariaDouble: [0, [Validators.required, Validators.min(0)]],
      valorDiariaTriple: [0, [Validators.required, Validators.min(0)]],
      valorDiariaQuadruple: [0, [Validators.required, Validators.min(0)]],
      valorUmaHora: [0, [Validators.min(0)]],
      valorDuasHora: [0, [Validators.min(0)]],
      valorTresHora: [0, [Validators.min(0)]],
      valorQuatroHora: [0, [Validators.min(0)]],
      valorNoite: [0, [Validators.min(0)]],
      segunda: [0, [Validators.min(0)]],
      terca: [0, [Validators.min(0)]],
      quarta: [0, [Validators.min(0)]],
      quinta: [0, [Validators.min(0)]],
      sexta: [0, [Validators.min(0)]],
      sabado: [0, [Validators.min(0)]],
      domingo: [0, [Validators.min(0)]]
    });
  }

  onSubmit(): void {
    if (this.tipoQuartoForm.valid) {
      this.isLoading = true;
      const tipoQuarto: TipoQuarto = this.tipoQuartoForm.value;
console.log(tipoQuarto);
      const operation = this.isEdit
        ? this.tipoQuartoService.updateTipoQuarto(tipoQuarto)
        : this.tipoQuartoService.createTipoQuarto(tipoQuarto);

      operation.subscribe({
        next: (result) => {
          this.isLoading = false;

         //  se o operation for true a mensagem deve ser atualizada para

          const mensagem = this.isEdit
          ? { titulo: 'Sucesso', texto: 'Tipo quarto atualizado com sucesso' }
          : { titulo: 'Sucesso', texto: 'Tipo quarto adicionado com sucesso' };

          this.showMessage(mensagem.titulo, mensagem.texto, 'success')
          .then(() => this.activeModal.close('Save click'));
 this.dialogRef.close(result);
       //   this.showMessage('Sucesso', 'Tipo quarto adicionado com sucesso', 'success').then(() => this.activeModal.close('Save click'));

        },
        error: (error) => {
          console.error('Erro ao salvar tipo de quarto:', error);
          this.isLoading = false;
          alert('Erro ao salvar tipo de quarto. Tente novamente.');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.tipoQuartoForm.controls).forEach(key => {
      const control = this.tipoQuartoForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.tipoQuartoForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.tipoQuartoForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) return `${fieldName} é obrigatório`;
    if (field.errors['min']) return `${fieldName} deve ser maior que zero`;
    if (field.errors['maxlength']) return `${fieldName} é muito longo`;

    return 'Campo inválido';
  }

  // Métodos auxiliares para aplicar valores em massa
  aplicarValorDiarias(): void {
    const valorBase = this.tipoQuartoForm.get('valorDiariaSingle')?.value || 0;
    const numericValue = this.ensureNumericValue(valorBase);
    this.tipoQuartoForm.patchValue({
      valorDiariaDouble: numericValue * 1.5,
      valorDiariaTriple: numericValue * 2,
      valorDiariaQuadruple: numericValue * 2.5
    });
  }

  aplicarValorHoras(): void {
    const valorBase = this.tipoQuartoForm.get('valorUmaHora')?.value || 0;
    const numericValue = this.ensureNumericValue(valorBase);
    this.tipoQuartoForm.patchValue({
      valorDuasHora: numericValue * 1.8,
      valorTresHora: numericValue * 2.5,
      valorQuatroHora: numericValue * 3,
      valorNoite: numericValue * 3.2
    });
  }

  // Funções de auto-fill específicas
  autoFillDouble(): void {
    const valorSingle = this.tipoQuartoForm.get('valorDiariaSingle')?.value || 0;
    const numericValue = this.ensureNumericValue(valorSingle);
    if (numericValue > 0) {
      this.tipoQuartoForm.patchValue({
        valorDiariaDouble: numericValue * 1.5
      });
    }
  }

  autoFillTriple(): void {
    const valorSingle = this.tipoQuartoForm.get('valorDiariaSingle')?.value || 0;
    const numericValue = this.ensureNumericValue(valorSingle);
    if (numericValue > 0) {
      this.tipoQuartoForm.patchValue({
        valorDiariaTriple: numericValue * 2
      });
    }
  }

  autoFillQuadruple(): void {
    const valorSingle = this.tipoQuartoForm.get('valorDiariaSingle')?.value || 0;
    const numericValue = this.ensureNumericValue(valorSingle);
    if (numericValue > 0) {
      this.tipoQuartoForm.patchValue({
        valorDiariaQuadruple: numericValue * 2.5
      });
    }
  }

  autoFillHoras(): void {
    const valorSimples = this.tipoQuartoForm.get('valorDiariaSingle')?.value || 0;
    const numericValue = this.ensureNumericValue(valorSimples);

    if (numericValue > 0) {
      // Calcular preços por hora baseado no valor diário
      const valorPorHora = numericValue / 24;
      this.tipoQuartoForm.patchValue({
        valorUmaHora: Math.round(valorPorHora * 3 * 100) / 100,
        valorDuasHora: Math.round(valorPorHora * 6 * 100) / 100,
        valorTresHora: Math.round(valorPorHora * 12 * 100) / 100,
        valorQuatroHora: Math.round(valorPorHora * 18 * 100) / 100,
        valorNoite: numericValue
      });
    }
  }

  autoFillAllDaily(): void {
    this.autoFillDouble();
    this.autoFillTriple();
    this.autoFillQuadruple();
  }

  formatarMoeda(fieldName: string): void {
    const control = this.tipoQuartoForm.get(fieldName);
    if (control && control.value) {
      // Converter string formatada para número
      const valor = this.parseFormattedNumber(control.value.toString());
      if (!isNaN(valor)) {
        // Manter o valor como número no form control
        control.setValue(valor, { emitEvent: false });
      }
    }
  }

  private parseFormattedNumber(value: string): number {
    // Remove espaços, pontos (separadores de milhares) e substitui vírgula por ponto
    return parseFloat(value.replace(/\s/g, '').replace(/\./g, '').replace(',', '.'));
  }

  private formatNumberForDisplay(value: number): string {
    if (isNaN(value) || value === null || value === undefined) return '';
    return new Intl.NumberFormat('pt-AO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  salvar(): void {
    if (this.tipoQuartoForm.valid) {
      this.salvando = true;

      // Preparar os dados garantindo que todos os valores monetários sejam números
      const formValue = this.tipoQuartoForm.value;
      const tipoQuarto: TipoQuarto = {
        ...formValue,
        valorDiariaSingle: this.ensureNumericValue(formValue.valorDiariaSingle),
        valorDiariaDouble: this.ensureNumericValue(formValue.valorDiariaDouble),
        valorDiariaTriple: this.ensureNumericValue(formValue.valorDiariaTriple),
        valorDiariaQuadruple: this.ensureNumericValue(formValue.valorDiariaQuadruple),
        valorUmaHora: this.ensureNumericValue(formValue.valorUmaHora),
        valorDuasHora: this.ensureNumericValue(formValue.valorDuasHora),
        valorTresHora: this.ensureNumericValue(formValue.valorTresHora),
        valorQuatroHora: this.ensureNumericValue(formValue.valorQuatroHora),
        valorNoite: this.ensureNumericValue(formValue.valorNoite),
        segunda: this.ensureNumericValue(formValue.segunda),
        terca: this.ensureNumericValue(formValue.terca),
        quarta: this.ensureNumericValue(formValue.quarta),
        quinta: this.ensureNumericValue(formValue.quinta),
        sexta: this.ensureNumericValue(formValue.sexta),
        sabado: this.ensureNumericValue(formValue.sabado),
        domingo: this.ensureNumericValue(formValue.domingo)
      };

      const operation = this.isEdit
        ? this.tipoQuartoService.updateTipoQuarto(tipoQuarto)
        : this.tipoQuartoService.createTipoQuarto(tipoQuarto);

      operation.subscribe({
        next: (result) => {
          this.salvando = false;
          this.dialogRef.close(result);
            const mensagem = this.isEdit
          ? { titulo: 'Sucesso', texto: 'Tipo quarto atualizado com sucesso' }
          : { titulo: 'Sucesso', texto: 'Tipo quarto adicionado com sucesso' };

          this.showMessage(mensagem.titulo, mensagem.texto, 'success')
          .then(() => this.activeModal.close('Save click'));
        },
        error: (error) => {
          console.error('Erro ao salvar tipo de quarto:', error);
          this.salvando = false;
          alert('Erro ao salvar tipo de quarto. Tente novamente.');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private ensureNumericValue(value: any): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const numericValue = this.parseFormattedNumber(value);
      return isNaN(numericValue) ? 0 : numericValue;
    }
    return 0;
  }

  fecharModal(): void {
    this.dialogRef.close();
  }
}
