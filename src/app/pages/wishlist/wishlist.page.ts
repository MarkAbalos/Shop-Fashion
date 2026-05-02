import { Component, OnInit } from '@angular/core';
import { ToastController, NavController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-wishlist',
  templateUrl: './wishlist.page.html',
  styleUrls: ['./wishlist.page.scss']
})
export class WishlistPage implements OnInit {
  wishlist: any[] = [];
  sortBy: 'recent' | 'price-asc' | 'price-desc' = 'recent';

  constructor(
    private toastCtrl: ToastController,
    private navCtrl: NavController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    try {
      const saved = localStorage.getItem('wishlist');
      if (saved) this.wishlist = JSON.parse(saved);
    } catch (e) {
      console.error('Failed loading wishlist', e);
    }
  }

  get sortedWishlist(): any[] {
    const list = [...this.wishlist];
    if (this.sortBy === 'price-asc')  return list.sort((a, b) => a.price - b.price);
    if (this.sortBy === 'price-desc') return list.sort((a, b) => b.price - a.price);
    return list; // recent = original order
  }

  setSort(sort: 'recent' | 'price-asc' | 'price-desc') {
    this.sortBy = sort;
  }

  getDiscount(item: any): number {
    if (!item.oldPrice || item.oldPrice <= item.price) return 0;
    return Math.round((1 - item.price / item.oldPrice) * 100);
  }

  async remove(item: any) {
    this.wishlist = this.wishlist.filter(i => i.id !== item.id);
    localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
    const t = await this.toastCtrl.create({
      message: 'Removed from wishlist',
      duration: 1500,
      color: 'danger',
      position: 'bottom'
    });
    await t.present();
  }

  async clearAll() {
    const alert = await this.alertCtrl.create({
      header: 'Clear wishlist?',
      message: 'All saved items will be removed.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Clear all',
          role: 'destructive',
          handler: () => {
            this.wishlist = [];
            localStorage.setItem('wishlist', JSON.stringify([]));
          }
        }
      ]
    });
    await alert.present();
  }

  async addToCart(item: any) {
    try {
      const saved = localStorage.getItem('cart');
      const cart: any[] = saved ? JSON.parse(saved) : [];
      const existing = cart.find(c => c.id === item.id);
      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cart.push({ ...item, quantity: 1 });
      }
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed adding to cart', e);
    }
    const t = await this.toastCtrl.create({
      message: `${item.name} added to cart!`,
      duration: 1800,
      color: 'success',
      position: 'bottom'
    });
    await t.present();
  }

  openProduct(item: any) {
    this.navCtrl.navigateForward(`/product-details/${item.id}`);
  }
}