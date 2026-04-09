import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PesquisaCartaDevedorComponent } from './pesquisa-carta-devedor.component';

describe('PesquisaCartaDevedorComponent', () => {
  let component: PesquisaCartaDevedorComponent;
  let fixture: ComponentFixture<PesquisaCartaDevedorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PesquisaCartaDevedorComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PesquisaCartaDevedorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
