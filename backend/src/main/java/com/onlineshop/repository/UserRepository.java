package com.onlineshop.repository;

import com.onlineshop.entity.UserAccount;
import com.onlineshop.entity.UserRole;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence operations for user accounts.
 */
public interface UserRepository extends JpaRepository<UserAccount, UUID> {

  /**
   * Finds an account by normalized e-mail.
   *
   * @param email account e-mail.
   * @return account when present.
   */
  Optional<UserAccount> findByEmailIgnoreCase(String email);

  /**
   * Checks if an e-mail is already used.
   *
   * @param email account e-mail.
   * @return true when the e-mail exists.
   */
  boolean existsByEmailIgnoreCase(String email);

  /**
   * Counts active accounts by role.
   *
   * @param role role to count.
   * @param active active flag.
   * @return number of matching accounts.
   */
  long countByRoleAndActive(UserRole role, boolean active);
}
