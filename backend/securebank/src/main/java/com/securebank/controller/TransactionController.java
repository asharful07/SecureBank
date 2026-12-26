
package com.securebank.controller;

import com.securebank.dto.TransactionRequest;
import com.securebank.dto.TransferRequest;
import com.securebank.entity.Account;
import com.securebank.entity.Transaction;
import com.securebank.repository.AccountRepository;
import com.securebank.service.TransactionService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;
    private final AccountRepository accountRepository;

    public TransactionController(
            TransactionService transactionService,
            AccountRepository accountRepository) {

        this.transactionService = transactionService;
        this.accountRepository = accountRepository;
    }

    // DEPOSIT
    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(
            @RequestBody TransactionRequest request,
            Authentication authentication) {

        verifyOwnership(
                request.getAccountNumber(),
                authentication.getName()
        );

        Transaction transaction = transactionService.deposit(
                request.getAccountNumber(),
                request.getAmount()
        );

        return ResponseEntity.ok(transactionResponse(transaction));
    }

    // WITHDRAW
    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(
            @RequestBody TransactionRequest request,
            Authentication authentication) {

        verifyOwnership(
                request.getAccountNumber(),
                authentication.getName()
        );

        Transaction transaction = transactionService.withdraw(
                request.getAccountNumber(),
                request.getAmount()
        );

        return ResponseEntity.ok(transactionResponse(transaction));
    }

    // TRANSFER
    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(
            @RequestBody TransferRequest request,
            Authentication authentication) {

        verifyOwnership(
                request.getFromAccountNumber(),
                authentication.getName()
        );

        Transaction transaction = transactionService.transfer(
                request.getFromAccountNumber(),
                request.getToAccountNumber(),
                request.getAmount()
        );

        return ResponseEntity.ok(transactionResponse(transaction));
    }

    // TRANSACTION HISTORY
    @GetMapping("/history/{accountNumber}")
    public ResponseEntity<?> history(
            @PathVariable String accountNumber,
            Authentication authentication) {

        Account account = verifyOwnership(
                accountNumber,
                authentication.getName()
        );

        var transactions = transactionService
                .getTransactionHistory(account.getId());

        return ResponseEntity.ok(
                transactions.stream()
                        .map(this::transactionResponse)
                        .toList()
        );
    }

    // VERIFY ACCOUNT OWNERSHIP
    private Account verifyOwnership(
            String accountNumber,
            String email) {

        Account account = accountRepository
                .findByAccountNumberWithCustomer(accountNumber)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));

        if (!account.getCustomer().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access denied"
            );
        }

        return account;
    }

    // TRANSACTION RESPONSE
    private Map<String, Object> transactionResponse(
            Transaction transaction) {

        return Map.of(
                "transactionId", transaction.getTransactionId(),
                "type", transaction.getTransactionType(),
                "amount", transaction.getAmount(),
                "status", transaction.getStatus(),

                "fromAccount",
                transaction.getFromAccount() == null
                        ? ""
                        : transaction.getFromAccount().getAccountNumber(),

                "toAccount",
                transaction.getToAccount() == null
                        ? ""
                        : transaction.getToAccount().getAccountNumber(),

                "createdAt",
                transaction.getCreatedAt().toString()
        );
    }
}
