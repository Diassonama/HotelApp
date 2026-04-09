import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApartamentoRackComponent } from './apartamento-rack.component';

describe('ApartamentoRackComponent', () => {
  let component: ApartamentoRackComponent;
  let fixture: ComponentFixture<ApartamentoRackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApartamentoRackComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApartamentoRackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
