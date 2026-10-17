import { ComponentFixture, TestBed } from '@angular/core/testing';

import * as PaymentModule from './payment';

const Payment = (PaymentModule as any).default ?? (PaymentModule as any).Payment;

describe('Payment', () => {
  let component: any;
  let fixture: ComponentFixture<any>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Payment],
    }).compileComponents();

    fixture = TestBed.createComponent(Payment);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
