import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranssitarAlunoClasseListComponent } from './transsitar-aluno-classe-list.component';

describe('TranssitarAlunoClasseListComponent', () => {
  let component: TranssitarAlunoClasseListComponent;
  let fixture: ComponentFixture<TranssitarAlunoClasseListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TranssitarAlunoClasseListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TranssitarAlunoClasseListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
