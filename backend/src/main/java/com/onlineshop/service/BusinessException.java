package com.onlineshop.service;

/**
 * Exception for domain rule violations such as duplicated e-mails.
 */
public class BusinessException extends RuntimeException {

  /**
   * Creates a business exception.
   *
   * @param message user-facing message.
   */
  public BusinessException(String message) {
    super(message);
  }
}
