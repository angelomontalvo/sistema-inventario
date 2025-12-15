import { ComponentFixture, TestBed } from '@angular/core/testing';

import { clientes } from './clientes';

describe('Clientes', () => {
  let component: clientes;
  let fixture: ComponentFixture<clientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [clientes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(clientes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
