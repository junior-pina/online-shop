package com.onlineshop.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Application account used for authentication and role-based access control.
 */
@Entity
@Table(name = "users")
public class UserAccount {

  @Id
  private UUID id;

  @Column(nullable = false, length = 140)
  private String name;

  @Column(nullable = false, unique = true, length = 180)
  private String email;

  @Column(nullable = false, length = 32)
  private String phone;

  @Column(nullable = false)
  private String passwordHash;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private UserRole role;

  @Column(nullable = false)
  private boolean active;

  @Column(nullable = false)
  private Instant createdAt;

  /**
   * JPA constructor.
   */
  protected UserAccount() {
  }

  /**
   * Creates an account with a generated UUID and creation timestamp.
   *
   * @param name user's full name.
   * @param email unique login e-mail.
   * @param phone contact phone.
   * @param passwordHash BCrypt password hash.
   * @param role access role.
   * @param active whether the account can log in.
   */
  public UserAccount(String name, String email, String phone, String passwordHash, UserRole role, boolean active) {
    this.id = UUID.randomUUID();
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.passwordHash = passwordHash;
    this.role = role;
    this.active = active;
    this.createdAt = Instant.now();
  }

  public UUID getId() {
    return id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = phone;
  }

  public String getPasswordHash() {
    return passwordHash;
  }

  public void setPasswordHash(String passwordHash) {
    this.passwordHash = passwordHash;
  }

  public UserRole getRole() {
    return role;
  }

  public void setRole(UserRole role) {
    this.role = role;
  }

  public boolean isActive() {
    return active;
  }

  public void setActive(boolean active) {
    this.active = active;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
