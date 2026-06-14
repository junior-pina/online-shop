package com.onlineshop.controller;

import com.onlineshop.dto.ProductRequest;
import com.onlineshop.dto.ProductResponse;
import com.onlineshop.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints for product catalog management.
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

  private final ProductService productService;

  /**
   * Creates the controller.
   *
   * @param productService product service.
   */
  public ProductController(ProductService productService) {
    this.productService = productService;
  }

  /**
   * Lists products.
   *
   * @return all products.
   */
  @GetMapping
  public List<ProductResponse> findAll() {
    return productService.findAll();
  }

  /**
   * Creates a product.
   *
   * @param request payload.
   * @return created product.
   */
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ProductResponse create(@Valid @RequestBody ProductRequest request) {
    return productService.create(request);
  }

  /**
   * Updates a product.
   *
   * @param id product id.
   * @param request payload.
   * @return updated product.
   */
  @PutMapping("/{id}")
  public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
    return productService.update(id, request);
  }

  /**
   * Deletes a product.
   *
   * @param id product id.
   */
  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable Long id) {
    productService.delete(id);
  }
}
