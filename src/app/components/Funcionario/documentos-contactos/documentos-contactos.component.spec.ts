import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosContactosComponent } from './documentos-contactos.component';

describe('DocumentosContactosComponent', () => {
  let component: DocumentosContactosComponent;
  let fixture: ComponentFixture<DocumentosContactosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentosContactosComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocumentosContactosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
