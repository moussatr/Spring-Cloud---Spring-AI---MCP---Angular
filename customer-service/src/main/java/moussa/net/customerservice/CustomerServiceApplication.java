package moussa.net.customerservice;

import moussa.net.customerservice.entities.Customer;
import moussa.net.customerservice.service.CustomerService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class CustomerServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CustomerServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner commandLineRunner(CustomerService customerService){
        return args -> {
            List<String> names = List.of("Moussa", "Amadou", "Bakar");
            names.forEach(name -> {
                customerService.saveCustiomer(Customer.builder().name(name).email(name + "@gmail.com").build());
            });
        };
    }

}
