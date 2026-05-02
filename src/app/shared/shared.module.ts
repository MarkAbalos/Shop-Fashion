import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ShoppingCartComponent } from '../components/shopping-cart/shopping-cart.component';
@NgModule({
  declarations: [ShoppingCartComponent],
  imports: [CommonModule, IonicModule],
  exports: [ShoppingCartComponent]
})
export class SharedModule {}
