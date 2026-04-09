import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlunoservicoFormComponent } from './alunoservico-form.component';

describe('AlunoservicoFormComponent', () => {
  let component: AlunoservicoFormComponent;
  let fixture: ComponentFixture<AlunoservicoFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlunoservicoFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlunoservicoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
