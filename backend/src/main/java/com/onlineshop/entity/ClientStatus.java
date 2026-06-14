package com.onlineshop.entity;

/**
 * Current status of a customer record.
 */
public enum ClientStatus {
  /**
   * Customer can place orders and be used in reports.
   */
  ACTIVATED,

  /**
   * Customer remains stored but should not be used in new sales.
   */
  DEACTIVATED
}
