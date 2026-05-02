import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { CartService, CartItem } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss']
})
export class CheckoutPage implements OnInit {
  items: CartItem[] = [];
  total = 0;
  merchandiseSubtotal = 0;
  originalSubtotal = 0;

  // simple shipping model
  shipping = {
    fullName: '',
    address: '',
    city: '',
    postal: '',
    phone: ''
  };

  // address editing state
  editingAddress = false;
  private shippingBackup: { fullName: string; address: string; city: string; postal: string; phone: string } | null = null;

  // supported payment options: cod, shofasion (wallet), later (buy now pay later), maribank, card
  paymentMethod: 'cod' | 'shofasion' | 'later' | 'maribank' | 'card' = 'cod';

  // additional UI state
  liabilityProtection = false;
  readonly liabilityFee = 15;

  voucherCode = '';
  voucherAmount = 0; // numeric voucher value applied

  shippingOption = {
    id: 'standard',
    label: 'Standard Local',
    estimate: 'Guaranteed to get by 8–10 Nov',
    note: '₱50 voucher if not attempted by 10 Nov 2025',
    cost: 60
  };

  shippingDiscount = 0;
  saved = 0;

  messageForSeller = '';

  constructor(
    private router: Router,
    private cart: CartService,
    private alertCtrl: AlertController
  ) {}

 ngOnInit() {
  const navState = history.state || {};

  if (navState && Array.isArray(navState.items) && navState.items.length > 0) {
    this.items = navState.items as CartItem[];
    this.total = navState.total || this.calculateTotal(this.items);
  } else {
    this.items = this.cart.getSnapshot();
    this.total = this.cart.getTotal();
  }

  if (!this.shipping.fullName) {
    this.shipping = {
      fullName: 'Jayzel Lance Macatuggal',
      address: '165 Zone-6, Bulala Sur, Aparri, Cagayan, North Luzon 1970',
      city: 'Aparri',
      postal: '1970',
      phone: '09171234567'
    };
  }

  this.recalculateTotals();
}
  startEditAddress() {
    // keep a shallow copy for cancel
    this.shippingBackup = { ...this.shipping };
    this.editingAddress = true;
  }

  saveAddress() {
    this.editingAddress = false;
    this.shippingBackup = null;
  }

  cancelEdit() {
    if (this.shippingBackup) {
      this.shipping = { ...this.shippingBackup };
    }
    this.shippingBackup = null;
    this.editingAddress = false;
  }

  calculateTotal(items: CartItem[]) {
    return items.reduce((s, it) => s + it.price * it.quantity, 0);
  }

  recalculateTotals() {
    const merchandise = this.items.reduce((s, it) => s + it.price * it.quantity, 0);
    const original = this.items.reduce((s, it) => s + (it.oldPrice || it.price) * it.quantity, 0);
    this.merchandiseSubtotal = merchandise;
    this.originalSubtotal = original;
    this.saved = Math.max(0, original - merchandise);

    // apply voucher amount (if numeric) to shipping discount first
    const voucher = Number(this.voucherAmount) || 0;
    this.shippingDiscount = Math.min(voucher, this.shippingOption.cost);

    const liability = this.liabilityProtection ? this.liabilityFee : 0;

    this.total = merchandise + this.shippingOption.cost - this.shippingDiscount + liability;
  }

  applyVoucher() {
    // Try parse voucherCode as number (simple UX). Otherwise do nothing.
    const num = Number(this.voucherCode.replace(/[^0-9\.]/g, '')) || 0;
    this.voucherAmount = num;
    this.recalculateTotals();
  }

  changeQty(item: CartItem, delta: number) {
    const next = Math.max(1, item.quantity + delta);
    // If this item exists in the shared cart service, update it there so other components reflect the change.
    const svcSnapshot = this.cart.getSnapshot();
    const found = svcSnapshot.find(i => i.id === item.id && i.selectedColor === item.selectedColor);
    if (found) {
      this.cart.updateQuantity(item.id, item.selectedColor, next);
      // Also update local view to reflect change immediately
      const local = this.items.find(i => i.id === item.id && i.selectedColor === item.selectedColor);
      if (local) { local.quantity = next; }
    } else {
      // local-only purchase (Buy Now). Update local array and recalc totals.
      const local = this.items.find(i => i.id === item.id && i.selectedColor === item.selectedColor);
      if (local) { local.quantity = next; }
    }
    this.recalculateTotals();
  }

  removeItem(item: CartItem) {
    // If present in shared cart, remove there as well
    const svcSnapshot = this.cart.getSnapshot();
    const found = svcSnapshot.find(i => i.id === item.id && i.selectedColor === item.selectedColor);
    if (found) {
      this.cart.removeItem(item.id, item.selectedColor);
    }
    // Remove from local items displayed on this page (works for both cart checkout and buy-now single product)
    this.items = this.items.filter(i => !(i.id === item.id && i.selectedColor === item.selectedColor));
    this.recalculateTotals();
  }

  async placeOrder() {
    // basic validation
    if (!this.shipping.fullName || !this.shipping.address) {
      const a = await this.alertCtrl.create({ header: 'Missing info', message: 'Please fill in shipping name and address.', buttons: ['OK'] });
      await a.present();
      return;
    }

    // Recalculate totals to ensure latest
    this.recalculateTotals();

    // Simulate order creation (replace with API call)
    const orderId = Math.floor(Math.random() * 900000) + 100000;

    // Build order object to persist in 'orders' localStorage
    const order = {
      id: orderId,
      items: this.items.map(it => ({ id: it.id, name: it.name, price: it.price, quantity: it.quantity, selectedColor: it.selectedColor, selectedImage: it.selectedImage })),
      merchandiseSubtotal: this.merchandiseSubtotal,
      shippingCost: this.shippingOption.cost,
      shippingDiscount: this.shippingDiscount,
      liabilityFee: this.liabilityProtection ? this.liabilityFee : 0,
      total: this.total,
      shipping: { ...this.shipping },
      paymentMethod: this.paymentMethod,
      messageForSeller: this.messageForSeller,
      date: new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }),
itemCount: this.items.reduce((sum, it) => sum + it.quantity, 0),
      status: 'Pending'
    };

    try {
      const saved = localStorage.getItem('orders');
      const orders = saved ? JSON.parse(saved) : [];
      // add to beginning so newest appears first
      orders.unshift(order);
      localStorage.setItem('orders', JSON.stringify(orders));
    } catch (e) {
      console.error('Failed saving order to localStorage', e);
    }

    // If any of the ordered items exist in the shared cart, clear the shared cart.
    const svcSnapshot = this.cart.getSnapshot();
    const anyInSharedCart = this.items.some(it => svcSnapshot.some(s => s.id === it.id && s.selectedColor === it.selectedColor));
    if (anyInSharedCart) {
      this.cart.clearCart();
    }

    const alert = await this.alertCtrl.create({
      header: 'Order Placed',
      message: `Thank you! Your order #${orderId} has been placed. Total payment: ₱${this.total.toLocaleString()}`,
      buttons: [
        {
          text: 'OK',
          handler: () => {
            // navigate home
            this.router.navigate(['/home']);
          }
        }
      ]
    });
    await alert.present();
  }
}
