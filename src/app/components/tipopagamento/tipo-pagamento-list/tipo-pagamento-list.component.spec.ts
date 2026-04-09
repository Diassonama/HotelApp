import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipoPagamentoListComponent } from './tipo-pagamento-list.component';

describe('TipoPagamentoListComponent', () => {
  let component: TipoPagamentoListComponent;
  let fixture: ComponentFixture<TipoPagamentoListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TipoPagamentoListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TipoPagamentoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
