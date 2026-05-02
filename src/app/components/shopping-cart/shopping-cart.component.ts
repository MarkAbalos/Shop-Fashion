import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { NavController, AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart.service';

@Component({
  selector: 'app-shopping-cart',
  templateUrl: './shopping-cart.component.html',
  styleUrls: ['./shopping-cart.component.scss']
})
export class ShoppingCartComponent implements OnInit, OnDestroy {
  @Input() open = false;
  @Output() close = new EventEmitter<void>();

  items: CartItem[] = [];
  total = 0;
  private sub: Subscription | null = null;

  constructor(
    private cart: CartService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
    private router: Router
  ) {}

  ngOnInit() {
    this.sub = this.cart.cart$.subscribe(items => {
      this.items = items;
      this.recalculate();
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  recalculate() {
    this.total = this.items.reduce((s, it) => s + it.price * it.quantity, 0);
  }

  increase(item: CartItem) {
    this.cart.updateQuantity(item.id, item.selectedColor, item.quantity + 1);
  }

  decrease(item: CartItem) {
    const next = Math.max(1, item.quantity - 1);
    this.cart.updateQuantity(item.id, item.selectedColor, next);
  }

  remove(item: CartItem) {
    this.cart.removeItem(item.id, item.selectedColor);
  }

  async clearAll() {
    const alert = await this.alertCtrl.create({
      header: 'Clear Cart',
      message: 'Remove all items from cart?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Clear', handler: () => this.cart.clearCart() }
      ]
    });
    await alert.present();
  }

  proceed() {
    if (this.items.length === 0) {
      // simple check
      return;
    }
    // navigate to checkout page or placeholder
    try {
      this.close.emit();
      // navigate and pass cart data via router state; CheckoutPage will also read from CartService as a fallback
      this.router.navigate(['/checkout'], { state: { items: this.items, total: this.total } });
    } catch (e) {
      // fallback alert
      this.alertCtrl.create({ header: 'Checkout', message: 'Checkout not implemented yet', buttons: ['OK'] }).then(a => a.present());
    }
  }
}
