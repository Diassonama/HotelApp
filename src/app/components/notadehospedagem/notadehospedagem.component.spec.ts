import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotadehospedagemComponent } from './notadehospedagem.component';

describe('NotadehospedagemComponent', () => {
  let component: NotadehospedagemComponent;
  let fixture: ComponentFixture<NotadehospedagemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NotadehospedagemComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NotadehospedagemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
