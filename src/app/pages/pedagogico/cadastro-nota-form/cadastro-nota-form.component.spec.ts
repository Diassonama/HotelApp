import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CadastroNotaFormComponent } from './cadastro-nota-form.component';

describe('CadastroNotaFormComponent', () => {
  let component: CadastroNotaFormComponent;
  let fixture: ComponentFixture<CadastroNotaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CadastroNotaFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CadastroNotaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
