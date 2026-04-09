import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemostrativoMensalComponent } from './demostrativo-mensal.component';

describe('DemostrativoMensalComponent', () => {
  let component: DemostrativoMensalComponent;
  let fixture: ComponentFixture<DemostrativoMensalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DemostrativoMensalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DemostrativoMensalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
