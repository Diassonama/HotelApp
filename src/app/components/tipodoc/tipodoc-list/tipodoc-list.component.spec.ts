import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipodocListComponent } from './tipodoc-list.component';

describe('TipodocListComponent', () => {
  let component: TipodocListComponent;
  let fixture: ComponentFixture<TipodocListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TipodocListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TipodocListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
