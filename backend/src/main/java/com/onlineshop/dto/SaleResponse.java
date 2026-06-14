package com.onlineshop.dto;

import com.onlineshop.entity.Sale;
import com.onlineshop.entity.SaleStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Sale data returned by report endpoints.
 *
 * @param id sale identifier.
 * @param orderCode human-readable order code.
 * @param customerName customer name.
 * @param saleDate sale date.
 * @param items sold item count.
 * @param total total amount.
 * @param status current sale status.
 */
public record SaleResponse(
    Long id,
    String orderCode,
    String customerName,
    LocalDate saleDate,
    int items,
    BigDecimal total,
    SaleStatus status
) {

  /**
   * Maps a sale entity to a response DTO.
   *
   * @param sale sale entity.
   * @return response DTO.
   */
  public static SaleResponse from(Sale sale) {
    return new SaleResponse(
        sale.getId(),
        sale.getOrderCode(),
        sale.getCustomerName(),
        sale.getSaleDate(),
        sale.getItems(),
        sale.getTotal(),
        sale.getStatus()
    );
  }
}
