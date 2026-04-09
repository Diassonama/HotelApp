import { Router } from '@angular/router';
import { Component, OnInit, Injector } from '@angular/core';
import { AuthService,  } from '@service/auth/auth.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BasePage } from '@shared/base-page';
import { SerialService, CaixaService } from '@service/index';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AberturaCaixaComponent } from '@component/caixa/abertura-caixa/abertura-caixa.component';
import { CONSTS } from '@shared/const';
import { ToastrService } from 'ngx-toastr';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})

export class LoginComponent extends BasePage  implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  isLoading: boolean = false;

  loginForm: FormGroup = new FormBuilder().group({
    email: new FormControl('', Validators.required),
    senha: new FormControl('', Validators.required)
  });
  constructor( injector: Injector,
    private routerCtrl: Router,
    private caixaService: CaixaService,
    public activeModal: NgbActiveModal,
    private toastr: ToastrService,
    private authLogin: AuthService,
    private serial: SerialService)
    {
      super(injector);
    }

prazo = 0;
contador= 0;



  ngOnInit(): void {
  }

  onSubmit(): void {
    if (!this.loginForm.valid) {
      return;
    }

    this.isLoading = true;

    this.authLogin.login(this.loginForm.value)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          if (response && response.sucesso) {
            this.authLogin.loadMenu(response.role)
              .pipe(takeUntil(this.destroySubject))
              .subscribe({
                next: () => {
                  this.isLoading = false;
                  this.routerCtrl.navigateByUrl("/dashboard").then(() => {
                    setTimeout(() => this.verificaCaixa(), 300);
                  });
                },
                error: (menuError) => {
                  console.error("Erro ao carregar menu:", menuError);
                  this.isLoading = false;
                  this.toastr.error('Erro ao carregar menu do sistema', 'Erro');
                }
              });
          } else {
            this.isLoading = false;
            this.toastr.error('Credenciais inválidas', 'Erro de Login');
          }
        },
        error: (error) => {
          console.error("Erro no login:", error);
          this.isLoading = false;
          const mensagem = error?.error?.message || error?.message || 'Verifique suas credenciais';
          this.toastr.error(mensagem, 'Erro de Autenticação');
        }
      });
  }

  verificaCaixa(): void {
    this.caixaService.caixaAtual({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (data: any) => {
          this.CaixaId = data;
          if (data === 0) {
            this.abrirModalAberturaCaixa();
          }
        },
        error: (err) => {
          console.error('Erro ao verificar caixa:', err);
          // Silencioso - não mostrar erro ao usuário
        }
      });
  }
  abrirModalAberturaCaixa(): void {
    const modalRef = this.modalService.open(AberturaCaixaComponent, {
      backdrop: 'static',
      size: 'md',
      keyboard: false,
      centered: true
    });

    modalRef.result.then(
      (result) => {
        console.log('Caixa aberto com sucesso:', result);
        this.CaixaId = result?.id || result;
      },
      (reason) => {
        console.log('Modal de abertura de caixa fechado:', reason);
      }
    );
  }

  getSerial(): void {
    this.serial.loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          if (!response) {
            console.warn('Resposta da API está vazia ou inválida:', response);
            return;
          }

          const prazo = response?.prazo;
          const contador = response?.contador;

          if (prazo == null || contador == null) {
            console.error('Os campos "prazo" ou "contador" estão ausentes na resposta:', response);
            return;
          }

          try {
            localStorage.setItem(CONSTS.PRAZO, String(prazo));
            localStorage.setItem(CONSTS.CONTADOR, String(contador));
            console.log('Dados salvos no localStorage:', { prazo, contador });
          } catch (error) {
            console.error('Erro ao salvar dados no localStorage:', error);
          }

          this._serial = response;

          // Cálculo com validação para evitar divisão por zero
          this.perc = prazo - contador;
          this.result = prazo > 0 ? (100 * this.perc) / prazo : 0;

          this.titulo = this.formatSubtitle(this.result);

          console.group('Resultado do getSerial');
          console.log('Prazo:', prazo);
          console.log('Contador:', contador);
          console.log('Perc:', this.perc);
          console.log('Resultado (%):', this.result);
          console.log('Título formatado:', this.titulo);
          console.groupEnd();
        },
        error: (err) => {
          console.error('Erro ao carregar serial:', err);
        }
      });
  }


  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
