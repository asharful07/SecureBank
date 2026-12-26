
package com.securebank.service;

import com.securebank.entity.Customer;
import com.securebank.repository.CustomerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Customer registerCustomer(Customer customer) {

        customer.setEmail(customer.getEmail().trim().toLowerCase());

        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new RuntimeException("Email is already registered");
        }

        customer.setPasswordHash(
                passwordEncoder.encode(customer.getPasswordHash()));

        return customerRepository.save(customer);
    }

    public Optional<Customer> getCustomerByEmail(String email) {
        return customerRepository.findByEmail(email);
    }

    public Optional<Customer> getCustomerById(Long id) {
        return customerRepository.findById(id);
    }
}
