import { TestBed } from '@angular/core/testing';

import { Productventa } from './productventa';

describe('Productventa', () => {
  let service: Productventa;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Productventa);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
