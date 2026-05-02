import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { LoadingController, ToastController, AlertController } from '@ionic/angular';

// Firebase v9+ modular imports
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, UserCredential } from 'firebase/auth';
import { firebaseConfig } from 'src/environments/firebase-config';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
})
export class SignupPage implements OnInit {
  form: FormGroup;
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      fullname: ['', [Validators.required, Validators.minLength(2)]],
      username: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      acceptedTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordsMatch });

    if (!getApps().length) {
      initializeApp(firebaseConfig as any);
    }

    const auth = getAuth();
    getRedirectResult(auth).then((result) => {
      if (result && result.user) {
        this.auth.persistUser(result.user);
        this.router.navigate(['/home']);
      }
    }).catch(() => {/* no-op */});
  }

  passwordsMatch(group: FormGroup) {
    return group.get('password')!.value === group.get('confirmPassword')!.value ? null : { mismatch: true };
  }

  togglePassword() { this.showPassword = !this.showPassword; }
  toggleConfirmPassword() { this.showConfirmPassword = !this.showConfirmPassword; }

  async onSignup() {
    if (this.form.invalid) return;
    const loading = await this.loadingCtrl.create({ message: 'Creating account...' });
    await loading.present();
    const { fullname, username, email, password } = this.form.value;
    try {
      const cred = await this.auth.signUp(email, password, fullname, username);
      // persist minimal info locally
      this.auth.persistUser(cred.user, { username });
      const toast = await this.toastCtrl.create({ message: 'Account created. Please login.', duration: 2000, color: 'success' });
      await toast.present();
      this.router.navigate(['/login']);
    } catch (err: any) {
      const alert = await this.alertCtrl.create({ header: 'Signup error', message: err?.message || 'Could not create account', buttons: ['OK'] });
      await alert.present();
    } finally {
      loading.dismiss();
    }
  }

  async signUpWithGoogle() {
    const loading = await this.loadingCtrl.create({ message: 'Signing in with Google...' });
    await loading.present();
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      const isNative = Capacitor.getPlatform && Capacitor.getPlatform() !== 'web';
      let credential: UserCredential;
      if (isNative) {
        await signInWithRedirect(auth, provider);
      } else {
        credential = await signInWithPopup(auth, provider);
        if (credential && credential.user) {
          this.auth.persistUser(credential.user);
          const toast = await this.toastCtrl.create({ message: 'Signed in with Google', duration: 1500 });
          await toast.present();
          this.router.navigate(['/home']);
        }
      }
    } catch (err: any) {
      const alert = await this.alertCtrl.create({ header: 'Error', message: err?.message || 'Google sign-in failed', buttons: ['OK'] });
      await alert.present();
    } finally { loading.dismiss(); }
  }

  async signUpWithFacebook() {
    const loading = await this.loadingCtrl.create({ message: 'Signing in with Facebook...' });
    await loading.present();
    try {
      const auth = getAuth();
      const provider = new FacebookAuthProvider();
      const isNative = Capacitor.getPlatform && Capacitor.getPlatform() !== 'web';
      let credential: UserCredential;
      if (isNative) {
        await signInWithRedirect(auth, provider);
      } else {
        credential = await signInWithPopup(auth, provider);
        if (credential && credential.user) {
          this.auth.persistUser(credential.user);
          const toast = await this.toastCtrl.create({ message: 'Signed in with Facebook', duration: 1500 });
          await toast.present();
          this.router.navigate(['/home']);
        }
      }
    } catch (err: any) {
      const alert = await this.alertCtrl.create({ header: 'Error', message: err?.message || 'Facebook sign-in failed', buttons: ['OK'] });
      await alert.present();
    } finally { loading.dismiss(); }
  }

  goToLogin() { this.router.navigate(['/login']); }
}
