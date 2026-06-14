package com.onlineshop;

import static org.assertj.core.api.Assertions.assertThat;

import com.onlineshop.dto.LoginRequest;
import com.onlineshop.repository.ProductRepository;
import com.onlineshop.repository.UserRepository;
import com.onlineshop.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Smoke tests for persistence, seed data and authentication.
 */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class OnlineShopApplicationTests {

  @Autowired
  private UserRepository userRepository;

  @Autowired
  private ProductRepository productRepository;

  @Autowired
  private UserService userService;

  /**
   * Verifies that default data is created and ADMIN login returns a JWT.
   */
  @Test
  void loadsDefaultDataAndAuthenticatesAdmin() {
    assertThat(userRepository.count()).isGreaterThanOrEqualTo(2);
    assertThat(productRepository.count()).isGreaterThanOrEqualTo(3);
    assertThat(userService.login(new LoginRequest("admin@onlineshop.com", "Admin@123")).token())
        .contains(".");
  }
}
