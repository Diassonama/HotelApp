import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaixaGestaoComponent } from './caixa-gestao.component';

describe('CaixaGestaoComponent', () => {
  let component: CaixaGestaoComponent;
  let fixture: ComponentFixture<CaixaGestaoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CaixaGestaoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CaixaGestaoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
