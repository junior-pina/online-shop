package com.onlineshop.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Product available in the store catalog.
 */
@Entity
@Table(name = "products")
public class Product {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 180)
  private String title;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal price;

  @Column(nullable = false, length = 800)
  private String description;

  @Column(nullable = false, length = 100)
  private String category;

  @Column(nullable = false, length = 600)
  private String image;

  @Column(nullable = false)
  private double ratingRate;

  @Column(nullable = false)
  private int ratingCount;

  @Column(nullable = false)
  private Instant createdAt;

  /**
   * JPA constructor.
   */
  protected Product() {
  }

  /**
   * Creates a product catalog entry.
   *
   * @param title product name.
   * @param price product price.
   * @param description product details.
   * @param category product category.
   * @param image public image URL.
   * @param ratingRate average rating.
   * @param ratingCount number of ratings.
   */
  public Product(
      String title,
      BigDecimal price,
      String description,
      String category,
      String image,
      double ratingRate,
      int ratingCount
  ) {
    this.title = title;
    this.price = price;
    this.description = description;
    this.category = category;
    this.image = image;
    this.ratingRate = ratingRate;
    this.ratingCount = ratingCount;
    this.createdAt = Instant.now();
  }

  public Long getId() {
    return id;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public BigDecimal getPrice() {
    return price;
  }

  public void setPrice(BigDecimal price) {
    this.price = price;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public String getCategory() {
    return category;
  }

  public void setCategory(String category) {
    this.category = category;
  }

  public String getImage() {
    return image;
  }

  public void setImage(String image) {
    this.image = image;
  }

  public double getRatingRate() {
    return ratingRate;
  }

  public void setRatingRate(double ratingRate) {
    this.ratingRate = ratingRate;
  }

  public int getRatingCount() {
    return ratingCount;
  }

  public void setRatingCount(int ratingCount) {
    this.ratingCount = ratingCount;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
