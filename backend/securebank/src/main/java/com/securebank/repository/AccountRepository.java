
package com.securebank.repository;

import com.securebank.entity.Account;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    boolean existsByAccountNumber(String accountNumber);

    // Fetch account with customer details
    @Query("""
        SELECT a FROM Account a
        JOIN FETCH a.customer
        WHERE a.accountNumber = :accountNumber
    """)
    Optional<Account> findByAccountNumberWithCustomer(
            @Param("accountNumber") String accountNumber
    );

    // Lock account while performing financial transactions
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT a FROM Account a
        WHERE a.accountNumber = :accountNumber
    """)
    Optional<Account> findByAccountNumberForUpdate(
            @Param("accountNumber") String accountNumber
    );

    List<Account> findByCustomer_EmailIgnoreCase(String email);
}
