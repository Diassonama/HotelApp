import { Component, Inject, Injector, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TipoHospedagem } from '../../../core/models/model';
import { TipoHospedagemService } from '../../../core/services/tipo-hospedagem.service';
import { BasePage } from 'app/shared/base-page';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export interface TipoHospedagemModalData {
  tipoHospedagem: any | null;
  isEdit: boolean;
}

@Component({
  selector: 'app-tipo-hospedagem-modal',
  templateUrl: './tipo-hospedagem-modal.component.html',
  styleUrls: ['./tipo-hospedagem-modal.component.scss'],
})
export class TipoHospedagemModalComponent extends BasePage implements OnInit {
  tipoHospedagemForm: FormGroup;
  isLoading = false;
  isEdit = false;
  isEditMode = false;
  salvando = false;

  constructor(
    injector: Injector,
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private tipoHospedagemService: TipoHospedagemService,
    private dialogRef: MatDialogRef<TipoHospedagemModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TipoHospedagemModalData
  ) {
    super(injector);
    this.isEdit = data.isEdit;
    this.isEditMode = data.isEdit;
    this.tipoHospedagemForm = this.createForm();
  }

  ngOnInit(): void {

    if (this.isEdit && this.data.tipoHospedagem) {
       console.log('Data received in modal:', this.data.tipoHospedagem);
      // this.tipoHospedagemForm.patchValue(this.data.tipoHospedagem);
      this.tipoHospedagemForm.patchValue(
        {
          Id: this.data.tipoHospedagem.id,
          Descricao: this.data.tipoHospedagem.descricao,
          Valor: this.data.tipoHospedagem.valor,
        }
        //this.data.tipoHospedagem);
      );
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      Id: [0],
      Descricao: ['', [Validators.required, Validators.maxLength(100)]],
      Valor: [0, [Validators.required, Validators.min(0)]],
    });
  }

  salvar(): void {
    if (this.tipoHospedagemForm.valid) {
      this.salvando = true;

      // Preparar os dados garantindo que o valor seja numérico
      const formValue = this.tipoHospedagemForm.value;
      const tipoHospedagem: TipoHospedagem = {
        ...formValue,
        Valor: this.ensureNumericValue(formValue.Valor),
      };

      const operation = this.isEdit
        ? this.tipoHospedagemService.atualizar(tipoHospedagem)
        : this.tipoHospedagemService.create(tipoHospedagem);

      operation.subscribe({
        next: (result) => {
          this.salvando = false;
          this.dialogRef.close(result);

          const mensagem = this.isEdit
            ? {
                titulo: 'Sucesso',
                texto: 'Tipo de hospedagem atualizado com sucesso',
              }
            : {
                titulo: 'Sucesso',
                texto: 'Tipo de hospedagem adicionado com sucesso',
              };

          this.showMessage(mensagem.titulo, mensagem.texto, 'success').then(
            () => this.activeModal.close('Save click')
          );
        },
        error: (error) => {
          console.error('Erro ao salvar tipo de hospedagem:', error);
          this.salvando = false;
          alert('Erro ao salvar tipo de hospedagem. Tente novamente.');
        },
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.tipoHospedagemForm.controls).forEach((key) => {
      const control = this.tipoHospedagemForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.tipoHospedagemForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.tipoHospedagemForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) return `${fieldName} é obrigatório`;
    if (field.errors['min']) return `${fieldName} deve ser maior que zero`;
    if (field.errors['maxlength']) return `${fieldName} é muito longo`;

    return 'Campo inválido';
  }

  formatarMoeda(fieldName: string): void {
    const control = this.tipoHospedagemForm.get(fieldName);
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
    return parseFloat(
      value.replace(/\s/g, '').replace(/\./g, '').replace(',', '.')
    );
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
