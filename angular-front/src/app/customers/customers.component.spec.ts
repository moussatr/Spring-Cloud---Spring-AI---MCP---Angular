import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CustomersComponent } from './customers.component';

describe('CustomersComponent', () => {
  let fixture: ComponentFixture<CustomersComponent>;
  let component: CustomersComponent;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomersComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(CustomersComponent);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpTestingController.verify());

  it('creates a customer and reloads the customer list', () => {
    httpTestingController.expectOne('http://localhost:9999/CUSTOMER-SERVICE/customers').flush([]);
    component.customerForm.setValue({ name: 'Awa Diallo', email: 'awa@example.com' });

    component.submitCustomer();

    httpTestingController.expectOne((request) =>
      request.method === 'POST' && request.url === 'http://localhost:9999/CUSTOMER-SERVICE/customers'
    ).flush({ id: 3, name: 'Awa Diallo', email: 'awa@example.com' });
    httpTestingController.expectOne('http://localhost:9999/CUSTOMER-SERVICE/customers')
      .flush([{ id: 3, name: 'Awa Diallo', email: 'awa@example.com' }]);

    expect(component.successMessage).toBe('Le client a été créé.');
  });
});
