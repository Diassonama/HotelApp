import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturaEmpresaListComponent } from './factura-empresa-list.component';

describe('FacturaEmpresaListComponent', () => {
  let component: FacturaEmpresaListComponent;
  let fixture: ComponentFixture<FacturaEmpresaListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturaEmpresaListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FacturaEmpresaListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
