import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EdificioRackComponent } from './edificio-rack.component';

describe('EdificioRackComponent', () => {
  let component: EdificioRackComponent;
  let fixture: ComponentFixture<EdificioRackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EdificioRackComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EdificioRackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
