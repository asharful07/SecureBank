
package com.securebank.repository;

import com.securebank.entity.Transaction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    @Query("""
        SELECT DISTINCT t
        FROM Transaction t
        LEFT JOIN FETCH t.fromAccount
        LEFT JOIN FETCH t.toAccount
        WHERE t.fromAccount.id = :accountId
           OR t.toAccount.id = :accountId
        ORDER BY t.createdAt DESC
    """)
    List<Transaction> findTransactionHistory(
            @Param("accountId") Long accountId
    );
}
