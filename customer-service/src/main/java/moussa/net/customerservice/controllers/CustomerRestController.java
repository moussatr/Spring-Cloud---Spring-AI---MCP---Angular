package moussa.net.customerservice.controllers;

import moussa.net.customerservice.entities.Customer;
import moussa.net.customerservice.repository.CustomerRepository;
import moussa.net.customerservice.service.CustomerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CustomerRestController {
    private CustomerService customerService;

    public CustomerRestController(CustomerService customerService){
        this.customerService = customerService;
    }

    @GetMapping("/customers")
    public List<Customer> getAllCustomers(){
        return customerService.getAllCustomers();
    }

    @GetMapping("/customers/{id}")
    public Customer findCustomerById(@PathVariable Long id){
        return customerService.findCustomerById(id);
    }

    @PostMapping("/customers")
    public Customer saveCustiomer(@RequestBody Customer customer){
        return customerService.saveCustiomer(customer);
    }
}
