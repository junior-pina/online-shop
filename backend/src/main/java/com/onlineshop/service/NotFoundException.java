package com.onlineshop.service;

/**
 * Exception used when a requested entity does not exist.
 */
public class NotFoundException extends RuntimeException {

  /**
   * Creates a not-found exception.
   *
   * @param message user-facing message.
   */
  public NotFoundException(String message) {
    super(message);
  }
}
