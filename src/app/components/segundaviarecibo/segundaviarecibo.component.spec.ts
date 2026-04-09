import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SegundaviareciboComponent } from './segundaviarecibo.component';

describe('SegundaviareciboComponent', () => {
  let component: SegundaviareciboComponent;
  let fixture: ComponentFixture<SegundaviareciboComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SegundaviareciboComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SegundaviareciboComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
