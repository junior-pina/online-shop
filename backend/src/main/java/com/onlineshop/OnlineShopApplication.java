package com.onlineshop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the Online Shop REST API.
 */
@SpringBootApplication
public class OnlineShopApplication {

  /**
   * Starts the Spring Boot application.
   *
   * @param args command-line arguments provided by the JVM.
   */
  public static void main(String[] args) {
    SpringApplication.run(OnlineShopApplication.class, args);
  }
}
