import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaixaPesquisaComponent } from './caixa-pesquisa.component';

describe('CaixaPesquisaComponent', () => {
  let component: CaixaPesquisaComponent;
  let fixture: ComponentFixture<CaixaPesquisaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CaixaPesquisaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CaixaPesquisaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
