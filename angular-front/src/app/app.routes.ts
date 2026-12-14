import { Routes } from '@angular/router';
import { AccountsComponent } from './accounts/accounts.component';
import { ChatComponent } from './chat/chat.component';
import { CustomersComponent } from './customers/customers.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'accounts' },
  { path: 'accounts', component: AccountsComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'chat', component: ChatComponent },
  { path: '**', redirectTo: 'accounts' }
];
