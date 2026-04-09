import { Component, Injector, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from '@shared/base-page';
import { ReportServerService, UtilsService } from '@service/index';
import { Publico } from '@shared/publico';
import { PesquisaConfig, ResultadoPesquisa } from '@shared/interfaces/pesquisa-config.interface';
import { Observable } from 'rxjs';
import { AnoLectivoActual } from '@core/models';

@Component({
  selector: 'app-pesquisa-carta-devedor',
  template: `
    <app-pesquisa-generica
      [config]="pesquisaConfig"
      [dadosAdicionais]="{ anoLetivo: anoLetivo | async }"
      (onPesquisar)="gerarRelatorio($event)"
      (onCancelar)="fecharModal()">
    </app-pesquisa-generica>
  `
})
export class PesquisaCartaDevedorComponent extends BasePage implements OnInit {
  pesquisaConfig: PesquisaConfig;
  anoLetivo: Observable<AnoLectivoActual[]>;

  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private utilservice: UtilsService,
    private reportService: ReportServerService,
    private publico: Publico
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.anoLetivo = this.utilservice.BuscaAnoLectivo();

    this.pesquisaConfig = {
      titulo: 'Carta de Devedor',
      subtitulo: 'Gere cartas para inquilinos com pendências financeiras',
      icone: 'mail_outline',
      botaoTexto: 'Gerar Carta',
      botaoIcone: 'picture_as_pdf',
      mostrarDataInicio: true,
      mostrarDataFim: true,
      campos: [
        {
          nome: 'AnoLectivo',
          label: 'Ano Lectivo',
          tipo: 'select',
          obrigatorio: true,
          icone: 'school',
          placeholder: 'Selecione o ano lectivo',
          opcoes: [] // Será preenchido quando anoLetivo carregar
        }
      ]
    };

    // Carregar opções do ano lectivo
   /*  this.anoLetivo.subscribe(anos => {
      if (anos && this.pesquisaConfig.campos) {
        this.pesquisaConfig.campos[0].opcoes = anos.map(ano => ({
          value: ano.id,
          label: ano.descricao
        }));
      }
    }); */
  }

  gerarRelatorio(dados: ResultadoPesquisa): void {
   /*  this.reportService.cartaDevedor(dados).subscribe(
      (response: Blob | MediaSource) => {
        const fileURL = URL.createObjectURL(response);
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = 'InquilinoDivida.pdf';
        link.click();
        window.URL.revokeObjectURL(link.href);

        this.showMessage('Sucesso', 'Relatório gerado com sucesso!', 'success');
      },
      (error: any) => {
        console.error('Erro ao gerar relatório:', error);
        this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório. Tente novamente.', 'error');
      }
    ); */
  }

  fecharModal(): void {
    this.activeModal.close();
  }
}

