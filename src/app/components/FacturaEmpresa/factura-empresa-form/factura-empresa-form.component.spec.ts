import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturaEmpresaFormComponent } from './factura-empresa-form.component';

describe('FacturaEmpresaFormComponent', () => {
  let component: FacturaEmpresaFormComponent;
  let fixture: ComponentFixture<FacturaEmpresaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturaEmpresaFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FacturaEmpresaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
