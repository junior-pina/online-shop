package com.onlineshop.controller;

import com.onlineshop.dto.ClientRequest;
import com.onlineshop.dto.ClientResponse;
import com.onlineshop.service.ClientService;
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
 * Administrative endpoints for customers.
 */
@RestController
@RequestMapping("/api/clients")
public class ClientController {

  private final ClientService clientService;

  /**
   * Creates the controller.
   *
   * @param clientService customer service.
   */
  public ClientController(ClientService clientService) {
    this.clientService = clientService;
  }

  /**
   * Lists customers.
   *
   * @return all customers.
   */
  @GetMapping
  public List<ClientResponse> findAll() {
    return clientService.findAll();
  }

  /**
   * Creates a customer.
   *
   * @param request payload.
   * @return created customer.
   */
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ClientResponse create(@Valid @RequestBody ClientRequest request) {
    return clientService.create(request);
  }

  /**
   * Updates a customer.
   *
   * @param id customer id.
   * @param request payload.
   * @return updated customer.
   */
  @PutMapping("/{id}")
  public ClientResponse update(@PathVariable Long id, @Valid @RequestBody ClientRequest request) {
    return clientService.update(id, request);
  }

  /**
   * Deletes a customer.
   *
   * @param id customer id.
   */
  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable Long id) {
    clientService.delete(id);
  }
}
