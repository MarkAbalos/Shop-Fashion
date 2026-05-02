import { Component, OnInit, ViewChild } from '@angular/core';
import { IonSlides } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-intro',
  templateUrl: './intro.page.html',
  styleUrls: ['./intro.page.scss'],
})
export class IntroPage implements OnInit {
  @ViewChild(IonSlides) slides!: IonSlides;
  activeSlide = 0;

  slideOpts = {
    initialSlide: 0,
    speed: 400
  };

  constructor(private router: Router) {}

  ngOnInit() {}

  async updateActiveSlide(event: any) {
    this.activeSlide = await this.slides.getActiveIndex();
  }

  goToLogin() {
    this.router.navigateByUrl('/login');
  }
}