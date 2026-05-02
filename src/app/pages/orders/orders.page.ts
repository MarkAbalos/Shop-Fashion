import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss']
})
export class OrdersPage implements OnInit {
  orders: any[] = [];
  filteredOrders: any[] = [];
  activeFilter: string = 'all';

  constructor(private toastCtrl: ToastController) {}

  ngOnInit() {
    this.loadOrders();
  }

  ionViewWillEnter() {
    this.loadOrders();
  }

  loadOrders() {
    try {
      const saved = localStorage.getItem('orders');
      this.orders = saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed loading orders', e);
      this.orders = [];
    }
    this.activeFilter = 'all';
    this.filteredOrders = [...this.orders];
  }

  filterOrders(status: string) {
    this.activeFilter = status;
    this.filteredOrders = status === 'all'
      ? [...this.orders]
      : this.orders.filter(o => (o.status || 'pending').toLowerCase() === status);
  }

  async viewOrder(order: any) {
    const t = await this.toastCtrl.create({
      message: `Viewing order #${order.id}`,
      duration: 1500,
      position: 'bottom'
    });
    await t.present();
  }
}