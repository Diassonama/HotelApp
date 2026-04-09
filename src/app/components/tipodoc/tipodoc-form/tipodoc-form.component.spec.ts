import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipodocFormComponent } from './tipodoc-form.component';

describe('TipodocFormComponent', () => {
  let component: TipodocFormComponent;
  let fixture: ComponentFixture<TipodocFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TipodocFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TipodocFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
