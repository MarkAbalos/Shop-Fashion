import { Component, OnInit, OnDestroy } from '@angular/core';
import { AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { UserService, UserProfile } from '../../services/user.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss']
})
export class ProfilePage implements OnInit, OnDestroy {

  userProfile: UserProfile = {
    name: 'Guest User',
    email: 'guest@shofashion.com',
    avatar: 'assets/images/default-avatar.png'
  };

  notificationsEnabled = true;
  orderUpdatesEnabled = true;
  promoAlertsEnabled = false;

  private profileSub: Subscription | undefined;

  constructor(
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private actionSheetCtrl: ActionSheetController,
    private userService: UserService
  ) {}

  ngOnInit() {
    // Left empty intentionally — loading is handled in ionViewWillEnter
  }

  // ✅ This fires every time you navigate TO this page (not just the first time)
  ionViewWillEnter() {
    this.profileSub = this.userService.user$.subscribe((p) => {
      if (p) {
        this.userProfile = { ...p } as UserProfile;
      }
    });
  }

  // ✅ Unsubscribe when leaving the page to prevent memory leaks
  ionViewWillLeave() {
    if (this.profileSub) {
      this.profileSub.unsubscribe();
    }
  }

  ngOnDestroy() {
    if (this.profileSub) {
      this.profileSub.unsubscribe();
    }
  }

  async changePhoto() {
    const sheet = await this.actionSheetCtrl.create({
      header: 'Change Profile Photo',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera-outline',
          handler: () => this.capturePhoto(CameraSource.Camera)
        },
        {
          text: 'Choose from Gallery',
          icon: 'image-outline',
          handler: () => this.capturePhoto(CameraSource.Photos)
        },
        {
          text: 'Remove Photo',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => this.removePhoto()
        },
        { text: 'Cancel', icon: 'close-outline', role: 'cancel' }
      ]
    });
    await sheet.present();
  }

  private async capturePhoto(source: CameraSource) {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.DataUrl,
        source,
        quality: 85,
        allowEditing: true,
        width: 400,
        height: 400
      });
      if (photo.dataUrl) {
        this.userProfile.avatar = photo.dataUrl;
        this.userService.setProfile(this.userProfile); // ✅ Persists to localStorage via UserService
        this.showToast('Profile photo updated');
      }
    } catch (err) {
      // User cancelled — no-op
    }
  }

  private removePhoto() {
    this.userProfile.avatar = 'assets/images/default-avatar.png';
    this.userService.setProfile(this.userProfile);
    this.showToast('Photo removed');
  }

  async editName() {
    const alert = await this.alertCtrl.create({
      header: 'Edit Name',
      inputs: [
        { name: 'name', type: 'text', value: this.userProfile.name, placeholder: 'Full name' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (res) => {
            const trimmed = (res.name || '').trim();
            if (!trimmed) return false;
            this.userProfile.name = trimmed;
            this.userService.setProfile(this.userProfile);
            this.showToast('Name updated');
          }
        }
      ]
    });
    await alert.present();
  }

  async editEmail() {
    const alert = await this.alertCtrl.create({
      header: 'Edit Email',
      inputs: [
        { name: 'email', type: 'email', value: this.userProfile.email, placeholder: 'Email address' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (res) => {
            const trimmed = (res.email || '').trim();
            if (!trimmed || !trimmed.includes('@')) {
              this.showToast('Please enter a valid email', 'warning');
              return false;
            }
            this.userProfile.email = trimmed;
            this.userService.setProfile(this.userProfile);
            this.showToast('Email updated');
          }
        }
      ]
    });
    await alert.present();
  }

  async changePassword() {
    const alert = await this.alertCtrl.create({
      header: 'Change Password',
      inputs: [
        { name: 'current', type: 'password', placeholder: 'Current password' },
        { name: 'newPass', type: 'password', placeholder: 'New password (min 8 chars)' },
        { name: 'confirm', type: 'password', placeholder: 'Confirm new password' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Update',
          handler: (res) => {
            if (!res.current) {
              this.showToast('Enter your current password', 'warning');
              return false;
            }
            if ((res.newPass || '').length < 8) {
              this.showToast('New password must be at least 8 characters', 'warning');
              return false;
            }
            if (res.newPass !== res.confirm) {
              this.showToast('Passwords do not match', 'warning');
              return false;
            }
            this.showToast('Password changed successfully');
          }
        }
      ]
    });
    await alert.present();
  }

  toggleNotifications(event: any) {
    this.notificationsEnabled = event.detail.checked;
    if (!this.notificationsEnabled) {
      this.orderUpdatesEnabled = false;
      this.promoAlertsEnabled = false;
    }
    this.showToast(this.notificationsEnabled ? 'Notifications enabled' : 'Notifications disabled');
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Log Out',
      message: 'Are you sure you want to log out?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Log Out',
          role: 'destructive',
          handler: () => {
            this.showToast('Logged out');
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteAccount() {
    const alert = await this.alertCtrl.create({
      header: 'Delete Account',
      message: 'This action is permanent and cannot be undone. All your data will be erased.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.showToast('Account deleted');
          }
        }
      ]
    });
    await alert.present();
  }

  private async showToast(msg: string, color: string = 'success') {
    const t = await this.toastCtrl.create({
      message: msg,
      duration: 1800,
      position: 'bottom',
      color
    });
    await t.present();
  }
}