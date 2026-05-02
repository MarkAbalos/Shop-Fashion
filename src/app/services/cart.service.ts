import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  oldPrice?: number;
  quantity: number;
  selectedColor?: string;
  selectedImage?: string;
  seller?: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private storageKey = 'shoppingCart';
  private subject = new BehaviorSubject<CartItem[]>(this.loadFromStorage());
  readonly cart$ = this.subject.asObservable();

  constructor() {}

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return [];
      return JSON.parse(raw) as CartItem[];
    } catch (e) {
      console.error('CartService: failed to load from storage', e);
      return [];
    }
  }

  private persist(items: CartItem[]) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
    } catch (e) {
      console.error('CartService: failed to persist cart', e);
    }
  }

  getSnapshot(): CartItem[] {
    return this.subject.value;
  }

  addItem(item: CartItem) {
    const items = [...this.subject.value];
    const existing = items.find(i => i.id === item.id && i.selectedColor === item.selectedColor);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      items.push({ ...item });
    }
    this.subject.next(items);
    this.persist(items);
  }

  updateQuantity(id: number, selectedColor: string | undefined, quantity: number) {
    const items = [...this.subject.value];
    const idx = items.findIndex(i => i.id === id && i.selectedColor === selectedColor);
    if (idx === -1) return;
    items[idx].quantity = Math.max(1, quantity);
    this.subject.next(items);
    this.persist(items);
  }

  removeItem(id: number, selectedColor?: string) {
    const items = this.subject.value.filter(i => !(i.id === id && i.selectedColor === selectedColor));
    this.subject.next(items);
    this.persist(items);
  }

  clearCart() {
    this.subject.next([]);
    try { localStorage.removeItem(this.storageKey); } catch (e) { /* ignore */ }
  }

  getTotal(): number {
    return this.subject.value.reduce((sum, it) => sum + it.price * it.quantity, 0);
  }
}
