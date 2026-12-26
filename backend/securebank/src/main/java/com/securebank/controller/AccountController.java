
package com.securebank.controller;

import com.securebank.dto.AccountRequest;
import com.securebank.entity.Account;
import com.securebank.entity.Customer;
import com.securebank.repository.AccountRepository;
import com.securebank.repository.CustomerRepository;
import com.securebank.service.AccountService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;

    public AccountController(
            AccountService accountService,
            CustomerRepository customerRepository,
            AccountRepository accountRepository) {

        this.accountService = accountService;
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
    }

    // Create account for logged-in customer
    @PostMapping
    public ResponseEntity<?> createAccount(
            @RequestBody AccountRequest request,
            Authentication authentication) {

        String email = getAuthenticatedEmail(authentication);

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"
                ));

        if (request.getAccountType() == null ||
                request.getAccountType().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Account type is required"
            );
        }

        Account account = accountService.createAccount(
                customer.getId(),
                request.getAccountType()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountResponse(account));
    }

    // Get all accounts belonging to logged-in customer
    @GetMapping("/my")
    public ResponseEntity<List<Map<String, Object>>> getMyAccounts(
            Authentication authentication) {

        String email = getAuthenticatedEmail(authentication);

        List<Account> accounts =
                accountRepository.findByCustomer_EmailIgnoreCase(email);

        List<Map<String, Object>> response = accounts.stream()
                .map(this::accountResponse)
                .toList();

        return ResponseEntity.ok(response);
    }

    // Get account by account number
    @GetMapping("/{accountNumber}")
    public ResponseEntity<Map<String, Object>> getAccount(
            @PathVariable String accountNumber,
            Authentication authentication) {

        String email = getAuthenticatedEmail(authentication);

        Account account = accountService
                .getAccountByNumberWithCustomer(accountNumber)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));

        // Verify account ownership
        if (!account.getCustomer().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this account"
            );
        }

        return ResponseEntity.ok(accountResponse(account));
    }

    // Get authenticated customer's email from JWT authentication
    private String getAuthenticatedEmail(Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication.getName() == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        return authentication.getName();
    }

    // Common account response
    private Map<String, Object> accountResponse(Account account) {

        return Map.of(
                "id", account.getId(),
                "accountNumber", account.getAccountNumber(),
                "accountType", account.getAccountType(),
                "balance", account.getBalance(),
                "status", account.getStatus()
        );
    }
}
