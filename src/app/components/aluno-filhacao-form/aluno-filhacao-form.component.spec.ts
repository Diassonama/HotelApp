import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlunoFilhacaoFormComponent } from './aluno-filhacao-form.component';

describe('AlunoFilhacaoFormComponent', () => {
  let component: AlunoFilhacaoFormComponent;
  let fixture: ComponentFixture<AlunoFilhacaoFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlunoFilhacaoFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlunoFilhacaoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
