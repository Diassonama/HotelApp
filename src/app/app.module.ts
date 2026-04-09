import { CUSTOM_ELEMENTS_SCHEMA, forwardRef, LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { LayoutComponent } from './pages/layout/layout.component';
import { LoginComponent } from './pages/login/login.component';
import { FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule , HTTP_INTERCEPTORS } from '@angular/common/http';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbModule, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
//import { LoginLayoutComponent } from './pages/layout/login-layout/login-layout.component';
import { HomeLayoutComponent } from './pages/layout/home-layout.component';
//import { HomeComponent } from './pages/home/home.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
//import { NavComponent } from './pages/nav/nav.component';
import { RouterModule, Routes } from '@angular/router';
import { LoginLayoutComponent } from './pages/layout/login-layout.component';

import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ErrorInterceptor } from './core/interceptors/error-interceptor';
import { CurrencyPipe, DatePipe, DecimalPipe, HashLocationStrategy, LocationStrategy, registerLocaleData } from '@angular/common';

import { SidebarModule } from 'ng-sidebar';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BreadcrumbModule } from 'angular-crumbs';
import { ModalPropinaComponent } from './pages/modal-propina/modal-propina.component';
import { PersonSearchPipe } from './pipe/person-search.pipe';
import { NgCircleProgressModule } from 'ng-circle-progress';

import { DateAdapter, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import localePt from '@angular/common/locales/pt';
import { SidenavComponent } from './pages/sidenav/sidenav.component';
import { HeaderComponent } from './pages/header/header.component';

registerLocaleData(localePt);
import * as moment from 'moment';

import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
//import { CaixaComponent } from './components/caixa/caixa.component';
import { BloqueioComponent } from './components/aluno-form/bloqueio/bloqueio.component';
import { Publico } from './shared/publico';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AlteraSenhaComponent } from './pages/login/altera-senha.component';
import { AlunoFilhacaoListComponent } from './components/aluno-filhacao-list/aluno-filhacao-list.component';
//import { DocumentosSecretariaListComponent } from './components/DocumentosSecretaria/documentos-secretaria-list/documentos-secretaria-list.component';
//import { TrocarAlunoTurmaListComponent } from './components/trocar-aluno-turma-list/trocar-aluno-turma-list.component';
import { TranssitarAlunoClasseListComponent } from './components/transsitar-aluno-classe-list/transsitar-aluno-classe-list.component';
// import { ConsultaDropDownComponent } from './shared/consulta-drop-down/consulta-drop-down.component';
import { PropinaComponent } from './components/propina/propina.component';
import { PagamentosComponent } from './components/pagamentos/pagamentos.component';
import { MyTootipDirective } from './shared/my-tootip.directive';
import { TooltipModule } from './shared/tooltip/tooltip.module';
import { FuncionarioFormComponent } from './components/Funcionario/funcionario-form/funcionario-form.component';
import { FuncionarioListComponent } from './components/Funcionario/funcionario-list/funcionario-list.component';
import { FuncionarioDadosPessoaisComponent } from './components/Funcionario/funcionario-dados-pessoais/funcionario-dados-pessoais.component';
import { ProfessorDisciplinasComponent } from './components/Funcionario/professor-disciplinas/professor-disciplinas.component';
import { DocumentosContactosComponent } from './components/Funcionario/documentos-contactos/documentos-contactos.component';
import { SharedModule } from './shared/shared.module';
import { HomeComponent } from './pages/home/home.component';
import { NavComponent } from './pages/nav/NavComponent';
import { FormularioModule } from './components';
import { PedagogicoModule } from './pages/pedagogico/pedagogico.module';
import { DisciplinaModule } from './components/disciplina/disciplina.module';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from "@angular/material/form-field";
import { CheckinFormComponent } from './components/Checkin/checkin-form/checkin-form.component';
import { AberturaCaixaComponent } from './components/AberturCaixa/abertura-caixa.component';
import { AberturaCaixaModule } from './components/abertura-caixa/abertura-caixa.module';
import { CheckoutManualModule } from './components/checkout-manual/checkout-manual.module';
import { ToastrModule } from 'ngx-toastr';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatToolbarModule } from '@angular/material/toolbar';


import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GenericTableComponent } from './components/generic-table/generic-table.component';
import { ExampleTableComponent } from './components/example-table/example-table.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AiChatModule } from './components/ai-chat/ai-chat.module';
import { ParametrosComponent } from './components/parametros/parametros.component';
import { TenantThemeConfigComponent } from './components/tenant-theme-config/tenant-theme-config.component';
import { TipoQuartosComponent } from './components/tipo-quartos/tipo-quartos.component';
import { TipoQuartoModalComponent } from './components/tipo-quartos/tipo-quarto-modal/tipo-quarto-modal.component';
import { TipoHospedagemComponent } from './components/tipo-hospedagem/tipo-hospedagem.component';
import { TipoHospedagemModalComponent } from './components/tipo-hospedagem/tipo-hospedagem-modal/tipo-hospedagem-modal.component';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule } from '@angular/material/dialog';
import { MatBadgeModule } from '@angular/material/badge';

// Sistema de Mensagens
import { MessageNotificationComponent } from './components/message-notification/message-notification.component';
import { ClickOutsideDirective } from './directives/click-outside.directive';



//import { FuncionarioRoutingModule } from './components/Funcionario/func-routing.module';
//import { TrocarAlunoTurmaListComponent } from './components/trocar-aluno-turma-list/trocar-aluno-turma-list.component';

const  MODULE = [ BrowserModule, AppRoutingModule, TooltipModule, BreadcrumbModule, BrowserAnimationsModule,MatSnackBarModule,
  FormularioModule, HttpClientModule, NgCircleProgressModule.forRoot(), NgMultiSelectDropDownModule.forRoot(), MatFormFieldModule,
  MatInputModule,MatTableModule, MatSortModule, MatPaginatorModule, MatToolbarModule,
  MatIconModule, MatButtonModule, MatMenuModule, MatTooltipModule, MatCheckboxModule, MatSelectModule, MatSidenavModule, MatExpansionModule, MatDividerModule, MatListModule,
  FormsModule, FontAwesomeModule, NgbModule, PedagogicoModule, SidebarModule.forRoot(), TabsModule.forRoot(), AiChatModule, MatProgressSpinnerModule, MatDialogModule, MatBadgeModule, AberturaCaixaModule, CheckoutManualModule];

const COMPONENTS = [AppComponent, NavComponent, DashboardComponent, LayoutComponent, LoginComponent, LoginLayoutComponent,
  HomeLayoutComponent,  ProfileComponent, ModalPropinaComponent, PersonSearchPipe, SidenavComponent, HeaderComponent,
   BloqueioComponent,  AlteraSenhaComponent, AlunoFilhacaoListComponent,HomeComponent,CheckinFormComponent,GenericTableComponent,ExampleTableComponent,
   TranssitarAlunoClasseListComponent, PropinaComponent, PagamentosComponent,MyTootipDirective,
   FuncionarioFormComponent, FuncionarioListComponent, FuncionarioDadosPessoaisComponent, ProfessorDisciplinasComponent, DocumentosContactosComponent,
   ParametrosComponent, TenantThemeConfigComponent, TipoQuartosComponent, TipoQuartoModalComponent, TipoHospedagemComponent, TipoHospedagemModalComponent,
   MessageNotificationComponent, ClickOutsideDirective
];



@NgModule({  declarations: [COMPONENTS],

  imports: [MODULE, ToastrModule.forRoot({
    timeOut: 3000, // Duração do alerta
    positionClass: 'toast-top-right', // Posição do alerta
    preventDuplicates: true, // Evitar duplicatas
    closeButton: true,
    progressBar: true,
  }),],
  providers: [MatNativeDateModule, CurrencyPipe, Publico, MatSnackBar,
    { provide: LocationStrategy, useClass: HashLocationStrategy,  },
     {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    },
     {
      provide: HTTP_INTERCEPTORS,
      useClass:  ErrorInterceptor,
      multi: true
    },
   /*  {
      provide: HTTP_INTERCEPTORS,
      useClass:  TokenExpInterceptor,
      multi: true
    }, */

    { provide: LOCALE_ID, useValue: 'pt-PT' },
    /* {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ListDisciplinaComponent),
      multi: true,
    }, */

    {provide: MAT_DATE_LOCALE, useValue: 'pt-PT'},

      NgbActiveModal,
      DecimalPipe,
      DatePipe,
  ],

  schemas:  [ CUSTOM_ELEMENTS_SCHEMA ],
  exports:[BrowserAnimationsModule,MatFormFieldModule, MatInputModule,],
 // entryComponents: [HomeComponent,CheckinFormComponent,AberturaCaixaComponent ],
 // providers: [CurrencyPipe],

  bootstrap: [AppComponent],
})
export class AppModule {}


