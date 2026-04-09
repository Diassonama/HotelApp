import { Component, Injector, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { AuthService, UsersService } from '@core/services';
//import { ConfirmedValidator } from '@shared/matchpassword.validator';
import { ConfirmedValidator } from '@shared/matchpassword.validator';
import { BasePage } from '@shared/base-page';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CustomvalidationService } from '@shared/customvalidation.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-altera-senha',
  templateUrl: './altera-senha.component.html',
  styleUrls: ['./altera-senha.component.scss']
})
export class AlteraSenhaComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector,private service: AuthService, public activeModal: NgbActiveModal,
    private toastr: ToastrService, private utilizadorService: UsersService,
    private customValidator: CustomvalidationService,
    private _formBuilder: FormBuilder,) {super(injector) }

  UtilizadorForm  =  this._formBuilder.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', Validators.required]}
  ,{
//  validator: this.MustMatch('Senha', 'ConfirmarSenha')
//validator: this.customValidator.MatchPassword('Senha', 'ConfirmarSenha'),
});

errors: { [key: string]: string } = {};  // Armazenará os erros de validação por campo


onSubmit(){


 // this.showLoadingView();
  this.utilizadorService.updatePassword(this.UtilizadorForm.value)
  .pipe(takeUntil(this.destroySubject))
  .subscribe({
      next: (response: any) => {


       // const messageType = response.success ? 'success' : 'info';

        const title = response.success ? 'Sucesso' : 'Atenção!';

     // response.success? this.toastr.success(`${response.message}`, 'Sucesso'):this.toastr.error(`${response.message}`, title);


    this.showMessage('Sucesso', 'Senha atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
  },

  error: (error: HttpErrorResponse) => {
    this.errors['server'] = 'Ocorreu um erro ao atualizar a senha.';
        console.error(error);
      //  this. dismissLoadingView();
   // this.showMessage('Erro', error.error, 'error').then(()=> this.activeModal.close('Update click'));
  }});
}


  ngOnInit(): void {

/*       this.service.getCurrentUserData().pipe(takeUntil(this.destroySubject)).subscribe((m:any) => {
      this.user.IdUtilizador = m.id
      this.user.Utilizador = m.email
    }
      ); */
  }
  private handleResponse(title: string, message: string, type: SweetAlertIcon): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
    });
  }

  // Método para fechar o modal
  private closeModal(): void {
    this.activeModal.close('Save click');
  }
  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  getPasswordStrength(): string {
    const password = this.UtilizadorForm.get('newPassword')?.value || '';
    let strength = 0;

    if (this.hasMinLength()) strength++;
    if (this.hasUpperCase()) strength++;
    if (this.hasLowerCase()) strength++;
    if (this.hasNumber()) strength++;
    if (this.hasSpecialChar()) strength++;

    if (strength <= 2) return 'weak';
    if (strength === 3) return 'fair';
    if (strength === 4) return 'good';
    return 'strong';
  }

  getPasswordStrengthText(): string {
    const strength = this.getPasswordStrength();
    const texts = {
      weak: 'Fraca',
      fair: 'Razoável',
      good: 'Boa',
      strong: 'Forte'
    };
    return texts[strength] || '';
  }

  hasMinLength(): boolean {
    const password = this.UtilizadorForm.get('newPassword')?.value || '';
    return password.length >= 8;
  }

  hasUpperCase(): boolean {
    const password = this.UtilizadorForm.get('newPassword')?.value || '';
    return /[A-Z]/.test(password);
  }

  hasLowerCase(): boolean {
    const password = this.UtilizadorForm.get('newPassword')?.value || '';
    return /[a-z]/.test(password);
  }

  hasNumber(): boolean {
    const password = this.UtilizadorForm.get('newPassword')?.value || '';
    return /\d/.test(password);
  }

  hasSpecialChar(): boolean {
    const password = this.UtilizadorForm.get('newPassword')?.value || '';
    return /[!@#$%^&*(),.?":{}|<>]/.test(password);
  }

  onCancel(): void {
    // Implementar lógica de cancelamento
  }
}
export const confirmPasswordValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  if (!control.parent || !control) {
      return null;
  }

  const password = control.parent.get('Senha');
  const passwordConfirm = control.parent.get('ConfirmarSenha');

  if (!password || !passwordConfirm) {
      return null;
  }

  if (passwordConfirm.value === '') {
      return null;
  }

  if (password.value === passwordConfirm.value) {
      return null;
  }

  if (password.value !== passwordConfirm.value) {
    return { passwordsNotMatching: true };
}

  return { passwordsNotMatching: true };

};
