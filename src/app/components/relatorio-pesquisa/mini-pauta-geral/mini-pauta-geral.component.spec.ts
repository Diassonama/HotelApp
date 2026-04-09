import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiniPautaGeralComponent } from './mini-pauta-geral.component';

describe('MiniPautaGeralComponent', () => {
  let component: MiniPautaGeralComponent;
  let fixture: ComponentFixture<MiniPautaGeralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MiniPautaGeralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MiniPautaGeralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
