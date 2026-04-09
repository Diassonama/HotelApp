import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosSecretariaListComponent } from './documentos-secretaria-list.component';

describe('DocumentosSecretariaListComponent', () => {
  let component: DocumentosSecretariaListComponent;
  let fixture: ComponentFixture<DocumentosSecretariaListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentosSecretariaListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocumentosSecretariaListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
