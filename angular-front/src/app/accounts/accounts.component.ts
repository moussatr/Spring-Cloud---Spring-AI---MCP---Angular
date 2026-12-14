import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, map, Observable, of, startWith, Subject, switchMap } from 'rxjs';
import { BankingApiService } from '../services/banking-api.service';
import { AccountListState } from '../models/banking.models';

@Component({
  selector: 'app-accounts',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './accounts.component.html',
  styleUrl: './accounts.component.css'
})
export class AccountsComponent {
  private readonly api = inject(BankingApiService);
  private readonly refreshAccounts = new Subject<void>();

  readonly accountForm = new FormGroup({
    type: new FormControl('CURRENT-ACCOUNT', { nonNullable: true, validators: [Validators.required] }),
    balance: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
    customerId: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] })
  });

  readonly accounts$: Observable<AccountListState> = this.refreshAccounts.pipe(
    startWith(undefined),
    switchMap(() => this.api.getAccounts().pipe(
      map((accounts) => ({ accounts, loading: false, errorMessage: '' })),
      startWith({ accounts: [], loading: true, errorMessage: '' }),
      catchError(() => of({
        accounts: [],
        loading: false,
        errorMessage: 'Impossible de charger les comptes. Vérifiez que les services et la passerelle sont démarrés.'
      }))
    ))
  );

  creating = false;
  formError = '';
  successMessage = '';

  reload(): void {
    this.refreshAccounts.next();
  }

  submitAccount(): void {
    this.formError = '';
    this.successMessage = '';
    if (this.accountForm.invalid) {
      this.accountForm.markAllAsTouched();
      return;
    }

    this.creating = true;
    this.api.createAccount(this.accountForm.getRawValue()).subscribe({
      next: () => {
        this.creating = false;
        this.successMessage = 'Le compte a été créé.';
        this.accountForm.reset({ type: 'CURRENT-ACCOUNT', balance: 0, customerId: 1 });
        this.refreshAccounts.next();
      },
      error: () => {
        this.creating = false;
        this.formError = 'La création du compte a échoué. Vérifiez que le client existe et réessayez.';
      }
    });
  }
}
