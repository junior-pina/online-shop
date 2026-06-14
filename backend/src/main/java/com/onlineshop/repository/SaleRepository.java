package com.onlineshop.repository;

import com.onlineshop.entity.Sale;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Persistence operations for sales.
 */
public interface SaleRepository extends JpaRepository<Sale, Long> {

  /**
   * Returns sales created after a specific date.
   *
   * @param date lower bound date.
   * @return matching sales.
   */
  List<Sale> findBySaleDateGreaterThanEqual(LocalDate date);
}
