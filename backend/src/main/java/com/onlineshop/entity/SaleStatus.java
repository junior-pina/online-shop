package com.onlineshop.entity;

/**
 * Processing state of a sale.
 */
public enum SaleStatus {
  /**
   * Payment was confirmed.
   */
  PAID,

  /**
   * Order is being prepared.
   */
  PROCESSING,

  /**
   * Order was shipped to the customer.
   */
  SHIPPED
}
