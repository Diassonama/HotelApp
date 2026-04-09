import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalPropinaComponent } from './modal-propina.component';

describe('ModalPropinaComponent', () => {
  let component: ModalPropinaComponent;
  let fixture: ComponentFixture<ModalPropinaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModalPropinaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalPropinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
