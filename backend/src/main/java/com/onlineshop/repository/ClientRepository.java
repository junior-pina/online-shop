package com.onlineshop.repository;

import com.onlineshop.entity.Client;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence operations for customers.
 */
public interface ClientRepository extends JpaRepository<Client, Long> {

  /**
   * Checks if an e-mail is already used by a customer.
   *
   * @param email customer e-mail.
   * @return true when the e-mail exists.
   */
  boolean existsByEmailIgnoreCase(String email);

  /**
   * Finds a customer by e-mail.
   *
   * @param email customer e-mail.
   * @return customer when present.
   */
  Optional<Client> findByEmailIgnoreCase(String email);
}
