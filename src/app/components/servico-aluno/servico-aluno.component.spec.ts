import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoAlunoComponent } from './servico-aluno.component';

describe('ServicoAlunoComponent', () => {
  let component: ServicoAlunoComponent;
  let fixture: ComponentFixture<ServicoAlunoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServicoAlunoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServicoAlunoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
