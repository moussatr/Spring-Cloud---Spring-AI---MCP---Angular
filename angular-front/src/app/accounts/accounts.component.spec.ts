import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AccountsComponent } from './accounts.component';

describe('AccountsComponent', () => {
  let component: AccountsComponent;
  let fixture: ComponentFixture<AccountsComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountsComponent);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpTestingController.verify());

  it('should create', () => {
    httpTestingController.expectOne('http://localhost:9999/EBANK-SERVICE/accounts').flush([]);
    expect(component).toBeTruthy();
  });

  it('should display accounts returned by the banking API', () => {
    httpTestingController.expectOne('http://localhost:9999/EBANK-SERVICE/accounts').flush([{
      id: 'account-1',
      type: 'CURRENT-ACCOUNT',
      balance: 150,
      customerId: 1,
      createdAt: '2026-01-01T00:00:00Z'
    }]);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('account-1');
    expect(fixture.nativeElement.textContent).toContain('CURRENT-ACCOUNT');
  });
});
