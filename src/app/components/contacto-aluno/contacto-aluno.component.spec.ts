import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactoAlunoComponent } from './contacto-aluno.component';

describe('ContactoAlunoComponent', () => {
  let component: ContactoAlunoComponent;
  let fixture: ComponentFixture<ContactoAlunoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContactoAlunoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactoAlunoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
