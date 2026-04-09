import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FecharContaRestauranteComponent } from './fechar-conta-restaurante.component';
import { ContaService } from '../../../services/conta.service';
import { PagamentoService } from '../../../services/pagamento.service';
import { ImpressaoService } from '../../../services/impressao.service';
import { of } from 'rxjs';

describe('FecharContaRestauranteComponent', () => {
  let component: FecharContaRestauranteComponent;
  let fixture: ComponentFixture<FecharContaRestauranteComponent>;
  let contaService: jasmine.SpyObj<ContaService>;
  let pagamentoService: jasmine.SpyObj<PagamentoService>;
  let impressaoService: jasmine.SpyObj<ImpressaoService>;

  beforeEach(async () => {
    const contaServiceSpy = jasmine.createSpyObj('ContaService', ['fecharConta']);
    const pagamentoServiceSpy = jasmine.createSpyObj('PagamentoService', ['finalizarPedido']);
    const impressaoServiceSpy = jasmine.createSpyObj('ImpressaoService', ['imprimirNota']);

    await TestBed.configureTestingModule({
      declarations: [ FecharContaRestauranteComponent ],
      providers: [
        { provide: ContaService, useValue: contaServiceSpy },
        { provide: PagamentoService, useValue: pagamentoServiceSpy },
        { provide: ImpressaoService, useValue: impressaoServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FecharContaRestauranteComponent);
    component = fixture.componentInstance;
    contaService = TestBed.inject(ContaService) as jasmine.SpyObj<ContaService>;
    pagamentoService = TestBed.inject(PagamentoService) as jasmine.SpyObj<PagamentoService>;
    impressaoService = TestBed.inject(ImpressaoService) as jasmine.SpyObj<ImpressaoService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close the account', () => {
    contaService.fecharConta.and.returnValue(of(true));
    component.fecharConta();
    expect(contaService.fecharConta).toHaveBeenCalled();
  });

  it('should finalize the order', () => {
    pagamentoService.finalizarPedido.and.returnValue(of(true));
    component.finalizarPedido();
    expect(pagamentoService.finalizarPedido).toHaveBeenCalled();
  });

  it('should print the invoice', () => {
    impressaoService.imprimirNota.and.returnValue(of(true));
    component.imprimirNota();
    expect(impressaoService.imprimirNota).toHaveBeenCalled();
  });
});