import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlunoFilhacaoListComponent } from './aluno-filhacao-list.component';

describe('AlunoFilhacaoListComponent', () => {
  let component: AlunoFilhacaoListComponent;
  let fixture: ComponentFixture<AlunoFilhacaoListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlunoFilhacaoListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlunoFilhacaoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
