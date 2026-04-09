import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelatorioPesquisaComponent } from './relatorio-pesquisa.component';

describe('RelatorioPesquisaComponent', () => {
  let component: RelatorioPesquisaComponent;
  let fixture: ComponentFixture<RelatorioPesquisaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RelatorioPesquisaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RelatorioPesquisaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
