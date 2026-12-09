package moussa.net.customerservice.service;

import moussa.net.customerservice.entities.Customer;
import moussa.net.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {
    private CustomerRepository customerRepository;
    public CustomerService(CustomerRepository customerRepository){
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers(){
        return customerRepository.findAll();
    }

    public Customer findCustomerById(Long id){
        return customerRepository.findById(id).orElseThrow(() -> new RuntimeException("Custommer not found"));
    }

    public Customer saveCustiomer(Customer customer){
        return customerRepository.save(customer);
    }
}
