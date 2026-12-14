export interface Account {
  id: string;
  balance: number;
  createdAt: string | number;
  type: string;
  customerId: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
}

export interface AccountListState {
  accounts: Account[];
  loading: boolean;
  errorMessage: string;
}

export interface CustomerListState {
  customers: Customer[];
  loading: boolean;
  errorMessage: string;
}
