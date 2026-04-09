import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturaEmpresaDetalheListComponent } from './factura-empresa-detalhe-list.component';

describe('FacturaEmpresaDetalheListComponent', () => {
  let component: FacturaEmpresaDetalheListComponent;
  let fixture: ComponentFixture<FacturaEmpresaDetalheListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturaEmpresaDetalheListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FacturaEmpresaDetalheListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
