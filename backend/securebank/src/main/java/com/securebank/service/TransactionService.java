
package com.securebank.service;

import com.securebank.entity.Account;
import com.securebank.entity.Transaction;
import com.securebank.repository.AccountRepository;
import com.securebank.repository.TransactionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class TransactionService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public TransactionService(
            AccountRepository accountRepository,
            TransactionRepository transactionRepository) {

        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    // DEPOSIT
    @Transactional
    public Transaction deposit(String accountNumber, BigDecimal amount) {

        validateAmount(amount);

        Account account = getActiveAccountForUpdate(accountNumber);

        account.setBalance(account.getBalance().add(amount));

        return saveTransaction(null, account, "DEPOSIT", amount);
    }

    // WITHDRAW
    @Transactional
    public Transaction withdraw(String accountNumber, BigDecimal amount) {

        validateAmount(amount);

        Account account = getActiveAccountForUpdate(accountNumber);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient balance"
            );
        }

        account.setBalance(account.getBalance().subtract(amount));

        return saveTransaction(account, null, "WITHDRAWAL", amount);
    }

    // TRANSFER
    @Transactional
    public Transaction transfer(
            String fromAccountNumber,
            String toAccountNumber,
            BigDecimal amount) {

        validateAmount(amount);

        if (fromAccountNumber == null ||
                toAccountNumber == null ||
                fromAccountNumber.equalsIgnoreCase(toAccountNumber)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid transfer: source and destination must be different accounts"
            );
        }

        // Lock accounts in consistent order to reduce deadlocks.
        String firstAccountNumber =
                fromAccountNumber.compareTo(toAccountNumber) < 0
                        ? fromAccountNumber : toAccountNumber;

        String secondAccountNumber =
                fromAccountNumber.compareTo(toAccountNumber) < 0
                        ? toAccountNumber : fromAccountNumber;

        Account firstAccount = getActiveAccountForUpdate(firstAccountNumber);
        Account secondAccount = getActiveAccountForUpdate(secondAccountNumber);

        Account fromAccount =
                firstAccount.getAccountNumber().equals(fromAccountNumber)
                        ? firstAccount : secondAccount;

        Account toAccount =
                firstAccount.getAccountNumber().equals(toAccountNumber)
                        ? firstAccount : secondAccount;

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient balance"
            );
        }

        fromAccount.setBalance(fromAccount.getBalance().subtract(amount));
        toAccount.setBalance(toAccount.getBalance().add(amount));

        return saveTransaction(
                fromAccount,
                toAccount,
                "TRANSFER",
                amount
        );
    }

    // TRANSACTION HISTORY
    @Transactional(readOnly = true)
    public List<Transaction> getTransactionHistory(Long accountId) {
        return transactionRepository.findTransactionHistory(accountId);
    }

    // LOAD ACCOUNT WITH DATABASE WRITE LOCK
    private Account getActiveAccountForUpdate(String accountNumber) {

        Account account = accountRepository
                .findByAccountNumberForUpdate(accountNumber)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));

        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Account is not active"
            );
        }

        return account;
    }

    // VALIDATE AMOUNT
    private void validateAmount(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Amount must be greater than zero"
            );
        }
    }

    // SAVE TRANSACTION
    private Transaction saveTransaction(
            Account fromAccount,
            Account toAccount,
            String type,
            BigDecimal amount) {

        Transaction transaction = new Transaction();

        transaction.setTransactionId(
                "TXN-" +
                        UUID.randomUUID()
                                .toString()
                                .substring(0, 8)
                                .toUpperCase()
        );

        transaction.setFromAccount(fromAccount);
        transaction.setToAccount(toAccount);
        transaction.setTransactionType(type);
        transaction.setAmount(amount);
        transaction.setStatus("SUCCESS");

        return transactionRepository.save(transaction);
    }
}
