import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Platform, AlertController, ToastController } from '@ionic/angular';
import { UserService, UserProfile } from '../../services/user.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
  darkMode = false;
  userProfile: UserProfile = {};

  constructor(
    private router: Router,
    private platform: Platform,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private userService: UserService
  ) {}

  ngOnInit() {
    // Load saved dark mode preference
    const prefersDark = localStorage.getItem('darkMode') === 'true';
    this.darkMode = prefersDark;
    document.body.classList.toggle('dark', this.darkMode);
    // Subscribe to profile changes so settings shows the latest
    this.userService.user$.subscribe((p) => {
      this.userProfile = { ...p } as UserProfile;
    });
  }

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    document.body.classList.toggle('dark', this.darkMode);
    localStorage.setItem('darkMode', this.darkMode.toString());
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  async openAccount() {
    const alert = await this.alertCtrl.create({
      header: 'Edit Account',
      inputs: [
        {
          name: 'fullName',
          type: 'text',
          placeholder: 'Full Name',
          value: this.userProfile.fullName || ''
        },
        {
          name: 'email',
          type: 'email',
          placeholder: 'Email',
          value: this.userProfile.email || ''
        },
        {
          name: 'location',
          type: 'text',
          placeholder: 'Enter your location (city, address)',
          value: this.userProfile.location || ''
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Save',
          handler: (data) => {
            this.userProfile.fullName = data.fullName;
            this.userProfile.email = data.email;
            this.userProfile.location = data.location;
            // Persist via UserService so other pages update immediately
            this.userService.setProfile(this.userProfile);
            this.presentToast('Profile saved');
          }
        }
      ]
    });
    await alert.present();
  }

  async openNotifications() {
    const alert = await this.alertCtrl.create({
      header: 'Notifications',
      inputs: [
        {
          name: 'emailNotifications',
          type: 'checkbox',
          label: 'Email Notifications',
          value: JSON.parse(localStorage.getItem('emailNotifications') || 'false')
        },
        {
          name: 'pushNotifications',
          type: 'checkbox',
          label: 'Push Notifications',
          value: JSON.parse(localStorage.getItem('pushNotifications') || 'false')
        }
      ],
      buttons: [
        'Cancel',
        {
          text: 'Save',
          handler: (data) => {
            // alert checkboxes return array of selected values; we store booleans keyed
            // For simple behaviour: if value exists, consider true
            const emailOn = data && data.indexOf && data.indexOf('emailNotifications') > -1;
            const pushOn = data && data.indexOf && data.indexOf('pushNotifications') > -1;
            localStorage.setItem('emailNotifications', JSON.stringify(emailOn));
            localStorage.setItem('pushNotifications', JSON.stringify(pushOn));
            this.presentToast('Notification preferences saved');
          }
        }
      ]
    });
    await alert.present();
  }

  async openPrivacy() {
    const alert = await this.alertCtrl.create({
      header: 'Privacy & Security',
      message: 'You can review and change privacy options here. To reset your password, use the Forgot Password flow on the Login screen.',
      buttons: ['OK']
    });
    await alert.present();
  }

  openHelp() {
    this.router.navigate(['/help']);
  }

  async openAbout() {
    const alert = await this.alertCtrl.create({
      header: 'About ShoFashion',
      message: '<strong>ShoFashion</strong><br/>Version: 1.0.0<br/>Simple shopping demo app.',
      buttons: ['OK']
    });
    await alert.present();
  }

  async openDeliveryTracker() {
    const alert = await this.alertCtrl.create({
      header: 'Track Delivery',
      inputs: [
        {
          name: 'trackingId',
          type: 'text',
          placeholder: 'Enter tracking ID (e.g. ABC123)'
        }
      ],
      buttons: [
        'Cancel',
        {
          text: 'Check',
          handler: (data) => {
            const id = (data && data.trackingId || '').trim();
            if (!id) {
              this.presentToast('Please enter a tracking ID');
              return false;
            }
            this.showTrackingStatus(id);
          }
        }
      ]
    });
    await alert.present();
  }

  private async showTrackingStatus(id: string) {
    // Simulate tracking progression by storing a numeric step in localStorage per id
    const key = `tracking:${id}`;
    let step = parseInt(localStorage.getItem(key) || '0', 10);
    const statuses = ['Order received', 'Processing', 'Shipped', 'Out for delivery', 'Delivered'];

    // Advance the tracking step up to final
    if (step < statuses.length - 1) {
      step = step + 1;
      localStorage.setItem(key, String(step));
    }

    const status = statuses[Math.min(step, statuses.length - 1)];

    const alert = await this.alertCtrl.create({
      header: `Status for ${id}`,
      message: `<strong>${status}</strong><br/><small>Last updated: ${new Date().toLocaleString()}</small>`,
      buttons: [
        {
          text: 'Close',
          role: 'cancel'
        },
        {
          text: 'Simulate Progress',
          handler: async () => {
            // bump to next status and re-show
            let next = Math.min(step + 1, statuses.length - 1);
            localStorage.setItem(key, String(next));
            await this.presentToast('Simulated progress. Check again to see update.');
          }
        }
      ]
    });

    await alert.present();
  }

  private async presentToast(msg: string) {
    const t = await this.toastCtrl.create({
      message: msg,
      duration: 1600,
      position: 'bottom'
    });
    await t.present();
  }
}
