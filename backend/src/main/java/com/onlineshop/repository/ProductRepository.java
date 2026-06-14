package com.onlineshop.repository;

import com.onlineshop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence operations for products.
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

  /**
   * Checks whether a product title is already registered.
   *
   * @param title product title.
   * @return true when title exists.
   */
  boolean existsByTitleIgnoreCase(String title);
}
