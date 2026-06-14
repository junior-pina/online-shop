package com.onlineshop.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Sale record used by reports and dashboard metrics.
 */
@Entity
@Table(name = "sales")
public class Sale {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 32)
  private String orderCode;

  @Column(nullable = false, length = 140)
  private String customerName;

  @Column(nullable = false)
  private LocalDate saleDate;

  @Column(nullable = false)
  private int items;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal total;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private SaleStatus status;

  /**
   * JPA constructor.
   */
  protected Sale() {
  }

  /**
   * Creates a sale record.
   *
   * @param orderCode human-readable order code.
   * @param customerName customer shown in reports.
   * @param saleDate sale date.
   * @param items number of sold items.
   * @param total sale total amount.
   * @param status current sale status.
   */
  public Sale(String orderCode, String customerName, LocalDate saleDate, int items, BigDecimal total, SaleStatus status) {
    this.orderCode = orderCode;
    this.customerName = customerName;
    this.saleDate = saleDate;
    this.items = items;
    this.total = total;
    this.status = status;
  }

  public Long getId() {
    return id;
  }

  public String getOrderCode() {
    return orderCode;
  }

  public String getCustomerName() {
    return customerName;
  }

  public LocalDate getSaleDate() {
    return saleDate;
  }

  public int getItems() {
    return items;
  }

  public BigDecimal getTotal() {
    return total;
  }

  public SaleStatus getStatus() {
    return status;
  }
}
