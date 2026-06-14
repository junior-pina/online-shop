package com.onlineshop.dto;

import com.onlineshop.entity.Product;
import java.math.BigDecimal;

/**
 * Product data returned by the API in the same shape expected by the React catalog.
 *
 * @param id product identifier.
 * @param title product name.
 * @param price product price.
 * @param description product details.
 * @param category product category.
 * @param image product image URL.
 * @param rating rating information.
 */
public record ProductResponse(
    Long id,
    String title,
    BigDecimal price,
    String description,
    String category,
    String image,
    Rating rating
) {

  /**
   * Rating details nested to match the frontend Product type.
   *
   * @param rate average rating.
   * @param count number of ratings.
   */
  public record Rating(double rate, int count) {
  }

  /**
   * Maps a product entity to a response DTO.
   *
   * @param product product entity.
   * @return response DTO.
   */
  public static ProductResponse from(Product product) {
    return new ProductResponse(
        product.getId(),
        product.getTitle(),
        product.getPrice(),
        product.getDescription(),
        product.getCategory(),
        product.getImage(),
        new Rating(product.getRatingRate(), product.getRatingCount())
    );
  }
}
