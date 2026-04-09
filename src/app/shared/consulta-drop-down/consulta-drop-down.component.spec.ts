import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultaDropDownComponent } from './consulta-drop-down.component';

describe('ConsultaDropDownComponent', () => {
  let component: ConsultaDropDownComponent;
  let fixture: ComponentFixture<ConsultaDropDownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsultaDropDownComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsultaDropDownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
