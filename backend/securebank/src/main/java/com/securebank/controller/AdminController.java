
package com.securebank.controller;

import com.securebank.repository.AccountRepository;
import com.securebank.repository.CustomerRepository;
import com.securebank.repository.TransactionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public AdminController(
            CustomerRepository customerRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository) {
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard() {

        return ResponseEntity.ok(Map.of(
                "totalCustomers", customerRepository.count(),
                "totalAccounts", accountRepository.count(),
                "totalTransactions", transactionRepository.count()
        ));
    }

    @GetMapping("/customers")
    public ResponseEntity<?> customers() {

        return ResponseEntity.ok(
                customerRepository.findAll().stream()
                        .map(customer -> Map.of(
                                "id", customer.getId(),
                                "firstName", customer.getFirstName(),
                                "lastName", customer.getLastName(),
                                "email", customer.getEmail(),
                                "phone", customer.getPhone()
                        ))
                        .toList()
        );
    }

    @GetMapping("/accounts")
    public ResponseEntity<?> accounts() {

        return ResponseEntity.ok(
                accountRepository.findAll().stream()
                        .map(account -> Map.of(
                                "id", account.getId(),
                                "accountNumber", account.getAccountNumber(),
                                "accountType", account.getAccountType(),
                                "balance", account.getBalance(),
                                "status", account.getStatus()
                        ))
                        .toList()
        );
    }

    @GetMapping("/transactions")
    public ResponseEntity<?> transactions() {

        return ResponseEntity.ok(
                transactionRepository.findAll().stream()
                        .map(transaction -> Map.of(
                                "transactionId", transaction.getTransactionId(),
                                "type", transaction.getTransactionType(),
                                "amount", transaction.getAmount(),
                                "status", transaction.getStatus()
                        ))
                        .toList()
        );
    }
}
