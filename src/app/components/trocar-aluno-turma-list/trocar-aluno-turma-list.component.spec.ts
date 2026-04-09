import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrocarAlunoTurmaListComponent } from './trocar-aluno-turma-list.component';

describe('TrocarAlunoTurmaListComponent', () => {
  let component: TrocarAlunoTurmaListComponent;
  let fixture: ComponentFixture<TrocarAlunoTurmaListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TrocarAlunoTurmaListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TrocarAlunoTurmaListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
