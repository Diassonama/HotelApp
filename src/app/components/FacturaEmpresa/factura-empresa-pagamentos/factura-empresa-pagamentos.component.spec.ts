import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturaEmpresaPagamentosComponent } from './factura-empresa-pagamentos.component';

describe('FacturaEmpresaPagamentosComponent', () => {
  let component: FacturaEmpresaPagamentosComponent;
  let fixture: ComponentFixture<FacturaEmpresaPagamentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturaEmpresaPagamentosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FacturaEmpresaPagamentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
