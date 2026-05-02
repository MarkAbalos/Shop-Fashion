import { Component, OnInit } from '@angular/core';
import { NavController, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';

// Firebase v9+ modular imports
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, UserCredential } from 'firebase/auth';
import { firebaseConfig } from 'src/environments/firebase-config';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  form: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private navCtrl: NavController,
    private auth: AuthService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
    // initialize firebase app if not already initialized
    if (!getApps().length) {
      initializeApp(firebaseConfig as any);
    }

    // handle redirect result (for signInWithRedirect flows)
    const auth = getAuth();
    getRedirectResult(auth).then((result) => {
      if (result && result.user) {
        this.auth.persistUser(result.user);
        this.navCtrl.navigateRoot('/home');
      }
    }).catch(() => {/* no-op */});
  }

  toggleShow() {
    this.showPassword = !this.showPassword;
  }

  async login() {
    if (this.form.invalid) return;
    const loading = await this.loadingCtrl.create({ message: 'Logging in...' });
    await loading.present();
    const { email, password } = this.form.value;
    try {
      const cred = await this.auth.signInWithEmail(email, password);
      this.auth.persistUser(cred.user);
      const toast = await this.toastCtrl.create({ message: 'Login successful', duration: 1500, color: 'success' });
      await toast.present();
      this.navCtrl.navigateRoot('/home');
    } catch (err: any) {
      const msg = err?.code ? this.firebaseErrorMessage(err.code) : 'Login failed. Please try again.';
      const alert = await this.alertCtrl.create({ header: 'Login error', message: msg, buttons: ['OK'] });
      await alert.present();
    } finally {
      loading.dismiss();
    }
  }

  async loginWithGoogle() {
    const loading = await this.loadingCtrl.create({ message: 'Signing in with Google...' });
    await loading.present();
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      let credential: UserCredential;
      const isNative = Capacitor.getPlatform && Capacitor.getPlatform() !== 'web';
      if (isNative) {
        // On native, redirect flow is more reliable inside a webview
        await signInWithRedirect(auth, provider);
        // result will be handled in ngOnInit via getRedirectResult
      } else {
        credential = await signInWithPopup(auth, provider);
        if (credential && credential.user) {
          this.auth.persistUser(credential.user);
          const toast = await this.toastCtrl.create({ message: 'Google sign-in successful', duration: 1500, color: 'success' });
          await toast.present();
          this.navCtrl.navigateRoot('/home');
        }
      }
    } catch (err: any) {
      const alert = await this.alertCtrl.create({ header: 'Google sign-in failed', message: err?.message || 'Please try again', buttons: ['OK'] });
      await alert.present();
    } finally {
      loading.dismiss();
    }
  }

  async loginWithFacebook() {
    const loading = await this.loadingCtrl.create({ message: 'Signing in with Facebook...' });
    await loading.present();
    try {
      const auth = getAuth();
      const provider = new FacebookAuthProvider();
      let credential: UserCredential;
      const isNative = Capacitor.getPlatform && Capacitor.getPlatform() !== 'web';
      if (isNative) {
        await signInWithRedirect(auth, provider);
      } else {
        credential = await signInWithPopup(auth, provider);
        if (credential && credential.user) {
          this.auth.persistUser(credential.user);
          const toast = await this.toastCtrl.create({ message: 'Facebook sign-in successful', duration: 1500, color: 'success' });
          await toast.present();
          this.navCtrl.navigateRoot('/home');
        }
      }
    } catch (err: any) {
      const alert = await this.alertCtrl.create({ header: 'Facebook sign-in failed', message: err?.message || 'Please try again', buttons: ['OK'] });
      await alert.present();
    } finally {
      loading.dismiss();
    }
  }

  async forgotPassword() {
    const alert = await this.alertCtrl.create({
      header: 'Reset password',
      inputs: [{ name: 'email', type: 'email', placeholder: 'Your email' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Send',
          handler: async (data) => {
            if (!data.email) return false;
            try {
              await this.auth.sendPasswordResetEmail(data.email);
              const to = await this.toastCtrl.create({ message: 'Password reset email sent', duration: 2000 });
              await to.present();
            } catch (err: any) {
              const e = await this.toastCtrl.create({ message: this.firebaseErrorMessage(err.code) || err.message, duration: 3000, color: 'danger' });
              await e.present();
            }
          }
        }
      ]
    });
    await alert.present();
  }

  goToSignup() {
    this.navCtrl.navigateForward('/signup');
  }

  private firebaseErrorMessage(code: string) {
    switch (code) {
      case 'auth/user-not-found': return 'No account found with this email.';
      case 'auth/wrong-password': return 'Incorrect password.';
      case 'auth/invalid-email': return 'Invalid email address.';
      case 'auth/user-disabled': return 'This user account has been disabled.';
      default: return 'Authentication error. Please try again.';
    }
  }
}
