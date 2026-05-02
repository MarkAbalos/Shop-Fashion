import { Component } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-help',
  templateUrl: './help.page.html',
  styleUrls: ['./help.page.scss']
})
export class HelpPage {
  faqs = [
    { q: 'How to track my order?', a: 'Go to Orders and tap an order to see tracking.' },
    { q: 'How to return an item?', a: 'Open the order and request a return.' },
    { q: 'Payment methods supported?', a: 'Credit card, GCash, COD where available.' }
  ];

  contact = { name: '', email: '', message: '' };

  constructor(private toastCtrl: ToastController) {}

  async submitContact() {
    const t = await this.toastCtrl.create({ message: 'Message sent. Our support will reach you soon.', duration: 2000 });
    await t.present();
    this.contact = { name: '', email: '', message: '' };
  }
}
