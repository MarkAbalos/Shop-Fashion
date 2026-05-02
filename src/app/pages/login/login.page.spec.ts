import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule, LoadingController, ToastController, AlertController } from '@ionic/angular';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import * as firebaseAuth from 'firebase/auth';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;

  beforeEach(waitForAsync(async () => {
    spyOn(firebaseAuth, 'getRedirectResult').and.returnValue(Promise.resolve(null) as any);

    const mockLoading = { create: jasmine.createSpy('create').and.returnValue(Promise.resolve({ present: () => Promise.resolve(), dismiss: () => Promise.resolve() })) };
    const mockToast = { create: jasmine.createSpy('create').and.returnValue(Promise.resolve({ present: () => Promise.resolve() })) };
    const mockAlert = { create: jasmine.createSpy('create').and.returnValue(Promise.resolve({ present: () => Promise.resolve() })) };

    await TestBed.configureTestingModule({
      declarations: [ LoginPage ],
      imports: [IonicModule.forRoot(), ReactiveFormsModule, RouterTestingModule],
      providers: [
        { provide: LoadingController, useValue: mockLoading },
        { provide: ToastController, useValue: mockToast },
        { provide: AlertController, useValue: mockAlert }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
