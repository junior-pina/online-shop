package com.onlineshop.entity;

/**
 * Access level assigned to an application user.
 */
public enum UserRole {
  /**
   * Full administrative access to clients, reports, products, users and settings.
   */
  ADMIN,

  /**
   * Customer access limited to the public shopping experience.
   */
  CLIENT
}
