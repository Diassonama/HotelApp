import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentoSecretariaFomComponent } from './documento-secretaria-fom.component';

describe('DocumentoSecretariaFomComponent', () => {
  let component: DocumentoSecretariaFomComponent;
  let fixture: ComponentFixture<DocumentoSecretariaFomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentoSecretariaFomComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocumentoSecretariaFomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
