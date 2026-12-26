
package com.securebank.controller;

import com.securebank.dto.RegisterRequest;
import com.securebank.dto.LoginRequest;
import com.securebank.entity.Customer;
import com.securebank.repository.AdminRepository;
import com.securebank.security.JwtService;
import com.securebank.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final CustomerService customerService;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            CustomerService customerService,
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.customerService = customerService;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        if (request.getFirstName() == null ||
                request.getFirstName().isBlank() ||
                request.getLastName() == null ||
                request.getLastName().isBlank() ||
                request.getEmail() == null ||
                request.getEmail().isBlank() ||
                request.getPassword() == null ||
                request.getPassword().length() < 8) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Enter valid details. Password must have at least 8 characters."));
        }

        Customer customer = new Customer();
        customer.setFirstName(request.getFirstName());
        customer.setLastName(request.getLastName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());
        customer.setPasswordHash(request.getPassword());

        Customer saved = customerService.registerCustomer(customer);

        return ResponseEntity.ok(Map.of(
                "message", "Registration successful",
                "customerId", saved.getId()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        Customer customer = customerService
                .getCustomerByEmail(request.getEmail().trim().toLowerCase())
                .orElse(null);

        if (customer == null ||
                !passwordEncoder.matches(
                        request.getPassword(),
                        customer.getPasswordHash())) {
            return ResponseEntity.status(401)
                    .body(Map.of("message", "Invalid email or password"));
        }

        String token = jwtService.generateToken(
                customer.getEmail(), "CUSTOMER");

        return ResponseEntity.ok(Map.of(
                "message", "Login successful",
                "token", token,
                "role", "CUSTOMER",
                "customerId", customer.getId(),
                "firstName", customer.getFirstName(),
                "lastName", customer.getLastName(),
                "email", customer.getEmail()
        ));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(
            @RequestBody LoginRequest request) {

        var admin = adminRepository
                .findByUsername(request.getEmail())
                .orElse(null);

        if (admin == null ||
                !passwordEncoder.matches(
                        request.getPassword(),
                        admin.getPasswordHash())) {
            return ResponseEntity.status(401)
                    .body(Map.of("message", "Invalid admin credentials"));
        }

        String token = jwtService.generateToken(
                admin.getUsername(), "ADMIN");

        return ResponseEntity.ok(Map.of(
                "message", "Admin login successful",
                "token", token,
                "role", "ADMIN",
                "username", admin.getUsername()
        ));
    }
}
