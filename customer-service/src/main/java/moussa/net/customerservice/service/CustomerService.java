package moussa.net.customerservice.service;

import moussa.net.customerservice.entities.Customer;
import moussa.net.customerservice.repository.CustomerRepository;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {
    private CustomerRepository customerRepository;
    public CustomerService(CustomerRepository customerRepository){
        this.customerRepository = customerRepository;
    }

    @McpTool(description = "Get all customers")
    public List<Customer> getAllCustomers(){
        return customerRepository.findAll();
    }

    @McpTool(description = "Find a customer by Id")
    public Customer findCustomerById(@McpToolParam(description = "Customer Id") Long id){
        return customerRepository.findById(id).orElseThrow(() -> new RuntimeException("Custommer not found"));
    }

    @McpTool(description = "Save a customer ")
    public Customer saveCustiomer(@McpToolParam(description = "Customer save with name and email") Customer customer){
        return customerRepository.save(customer);
    }
}
