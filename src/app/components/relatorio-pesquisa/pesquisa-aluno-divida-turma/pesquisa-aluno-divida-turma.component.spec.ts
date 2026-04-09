import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PesquisaAlunoDividaTurmaComponent } from './pesquisa-aluno-divida-turma.component';

describe('PesquisaAlunoDividaTurmaComponent', () => {
  let component: PesquisaAlunoDividaTurmaComponent;
  let fixture: ComponentFixture<PesquisaAlunoDividaTurmaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PesquisaAlunoDividaTurmaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PesquisaAlunoDividaTurmaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
