import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProdutoGridviewComponent } from './produto-gridview.component';

describe('ProdutoGridviewComponent', () => {
  let component: ProdutoGridviewComponent;
  let fixture: ComponentFixture<ProdutoGridviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProdutoGridviewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProdutoGridviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
