package com.onlineshop.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Customer profile managed by administrators.
 */
@Entity
@Table(name = "clients")
public class Client {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 140)
  private String name;

  @Column(nullable = false, unique = true, length = 180)
  private String email;

  @Column(length = 220)
  private String address;

  @Column(nullable = false, length = 32)
  private String phone;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private ClientStatus status;

  @Column(nullable = false)
  private Instant createdAt;

  /**
   * JPA constructor.
   */
  protected Client() {
  }

  /**
   * Creates a customer record.
   *
   * @param name customer's display name.
   * @param email unique contact e-mail.
   * @param address optional address.
   * @param phone contact phone.
   * @param status current customer status.
   */
  public Client(String name, String email, String address, String phone, ClientStatus status) {
    this.name = name;
    this.email = email;
    this.address = address;
    this.phone = phone;
    this.status = status;
    this.createdAt = Instant.now();
  }

  public Long getId() {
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

  public String getAddress() {
    return address;
  }

  public void setAddress(String address) {
    this.address = address;
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = phone;
  }

  public ClientStatus getStatus() {
    return status;
  }

  public void setStatus(ClientStatus status) {
    this.status = status;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
