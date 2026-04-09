import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LavendariaListComponent } from './lavendaria-list.component';

describe('LavendariaListComponent', () => {
  let component: LavendariaListComponent;
  let fixture: ComponentFixture<LavendariaListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LavendariaListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LavendariaListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
