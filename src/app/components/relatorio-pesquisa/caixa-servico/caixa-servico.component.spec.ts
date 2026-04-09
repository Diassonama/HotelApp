import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaixaServicoComponent } from './caixa-servico.component';

describe('CaixaServicoComponent', () => {
  let component: CaixaServicoComponent;
  let fixture: ComponentFixture<CaixaServicoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CaixaServicoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CaixaServicoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
