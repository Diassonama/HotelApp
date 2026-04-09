import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumoClasseComponent } from './resumo-classe.component';

describe('ResumoClasseComponent', () => {
  let component: ResumoClasseComponent;
  let fixture: ComponentFixture<ResumoClasseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResumoClasseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResumoClasseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
