import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlunoConfirmaMatriculaComponent } from './aluno-confirma-matricula.component';

describe('AlunoConfirmaMatriculaComponent', () => {
  let component: AlunoConfirmaMatriculaComponent;
  let fixture: ComponentFixture<AlunoConfirmaMatriculaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlunoConfirmaMatriculaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlunoConfirmaMatriculaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
