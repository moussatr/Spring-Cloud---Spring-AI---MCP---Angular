import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Account, Customer } from '../models/banking.models';

@Injectable({ providedIn: 'root' })
export class BankingApiService {
  private readonly http = inject(HttpClient);
  private readonly gatewayUrl = 'http://localhost:9999';

  getAccounts(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.gatewayUrl}/EBANK-SERVICE/accounts`);
  }

  createAccount(account: Pick<Account, 'type' | 'balance' | 'customerId'>): Observable<Account> {
    return this.http.post<Account>(`${this.gatewayUrl}/EBANK-SERVICE/accounts`, account);
  }

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.gatewayUrl}/CUSTOMER-SERVICE/customers`);
  }

  createCustomer(customer: Pick<Customer, 'name' | 'email'>): Observable<Customer> {
    return this.http.post<Customer>(`${this.gatewayUrl}/CUSTOMER-SERVICE/customers`, customer);
  }

  chat(query: string, conversationId: string): Observable<string> {
    const params = new HttpParams()
      .set('query', query)
      .set('conversationId', conversationId);

    return this.http.get(`${this.gatewayUrl}/EBANK-CHATBOT/chat`, {
      params,
      responseType: 'text'
    });
  }
}
