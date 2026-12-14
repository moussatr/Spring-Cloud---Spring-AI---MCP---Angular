import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, map, Observable, of, startWith, Subject, switchMap } from 'rxjs';
import { CustomerListState } from '../models/banking.models';
import { BankingApiService } from '../services/banking-api.service';

@Component({
  selector: 'app-customers',
  imports: [AsyncPipe, ReactiveFormsModule],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.css'
})
export class CustomersComponent {
  private readonly api = inject(BankingApiService);
  private readonly refreshCustomers = new Subject<void>();

  readonly customerForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] })
  });

  readonly customers$: Observable<CustomerListState> = this.refreshCustomers.pipe(
    startWith(undefined),
    switchMap(() => this.api.getCustomers().pipe(
      map((customers) => ({ customers, loading: false, errorMessage: '' })),
      startWith({ customers: [], loading: true, errorMessage: '' }),
      catchError(() => of({
        customers: [],
        loading: false,
        errorMessage: 'Impossible de charger les clients. Vérifiez que les services et la passerelle sont démarrés.'
      }))
    ))
  );

  creating = false;
  formError = '';
  successMessage = '';

  reload(): void {
    this.refreshCustomers.next();
  }

  submitCustomer(): void {
    this.formError = '';
    this.successMessage = '';
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.creating = true;
    this.api.createCustomer(this.customerForm.getRawValue()).subscribe({
      next: () => {
        this.creating = false;
        this.successMessage = 'Le client a été créé.';
        this.customerForm.reset({ name: '', email: '' });
        this.reload();
      },
      error: () => {
        this.creating = false;
        this.formError = 'La création du client a échoué. Vérifiez les données et réessayez.';
      }
    });
  }
}
