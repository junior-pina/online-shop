package com.onlineshop.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Payload for creating or editing a product.
 *
 * @param title product name.
 * @param price product price.
 * @param description product details.
 * @param category product category.
 * @param image product image URL.
 */
public record ProductRequest(
    @NotBlank @Size(max = 180) String title,
    @NotNull @DecimalMin("0.01") BigDecimal price,
    @NotBlank @Size(max = 800) String description,
    @NotBlank @Size(max = 100) String category,
    @NotBlank @Size(max = 600) String image
) {
}
