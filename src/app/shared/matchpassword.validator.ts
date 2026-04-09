import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";

/* export const matchpassword: ValidatorFn = (control: AbstractControl):ValidationErrors|null=>{
  let password = control.get('Senha');
 let  confirmpassword = control.get('ConfirmarSenha')
 if (password && confirmpassword && password?.value != confirmpassword?.value){
 return {
 passwordmatcherror : true
 }
 }
 return null;
 } */
 export function ConfirmedValidator(controlName: string, matchingControlName: string){
  return (formGroup: FormGroup) => {
      const control = formGroup.controls[controlName];
      const matchingControl = formGroup.controls[matchingControlName];
      if (matchingControl.errors && !matchingControl.errors.confirmedValidator) {
          return;
      }
      if (control.value !== matchingControl.value) {
          matchingControl.setErrors({ confirmedValidator: true });
      } else {
          matchingControl.setErrors(null);
      }
  }
}
