import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfessorDisciplinasComponent } from './professor-disciplinas.component';

describe('ProfessorDisciplinasComponent', () => {
  let component: ProfessorDisciplinasComponent;
  let fixture: ComponentFixture<ProfessorDisciplinasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProfessorDisciplinasComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfessorDisciplinasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
