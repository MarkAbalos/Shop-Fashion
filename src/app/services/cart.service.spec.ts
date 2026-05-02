import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
    service.clearCart();
  });

  it('should start empty', () => {
    expect(service.getSnapshot()).toEqual([]);
  });

  it('should add items and aggregate quantity', () => {
    service.addItem({ id: 1, name: 'A', price: 100, quantity: 1 } as any);
    service.addItem({ id: 1, name: 'A', price: 100, quantity: 2 } as any);
    const items = service.getSnapshot();
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(3);
  });

  it('should update quantity and not go below 1', () => {
    service.addItem({ id: 2, name: 'B', price: 50, quantity: 1 } as any);
    service.updateQuantity(2, undefined, 5);
    expect(service.getSnapshot()[0].quantity).toBe(5);
    service.updateQuantity(2, undefined, 0);
    expect(service.getSnapshot()[0].quantity).toBe(1);
  });

  it('should remove item and clear cart', () => {
    service.addItem({ id: 3, name: 'C', price: 10, quantity: 1 } as any);
    expect(service.getSnapshot().length).toBe(1);
    service.removeItem(3);
    expect(service.getSnapshot().length).toBe(0);
    service.addItem({ id: 4, name: 'D', price: 20, quantity: 1 } as any);
    service.clearCart();
    expect(service.getSnapshot().length).toBe(0);
  });
});
