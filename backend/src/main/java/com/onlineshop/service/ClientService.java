package com.onlineshop.service;

import com.onlineshop.dto.ClientRequest;
import com.onlineshop.dto.ClientResponse;
import com.onlineshop.entity.Client;
import com.onlineshop.repository.ClientRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business rules for customer management.
 */
@Service
public class ClientService {

  private final ClientRepository clientRepository;

  /**
   * Creates the customer service.
   *
   * @param clientRepository customer persistence.
   */
  public ClientService(ClientRepository clientRepository) {
    this.clientRepository = clientRepository;
  }

  /**
   * Returns all customers ordered by newest first.
   *
   * @return customers.
   */
  @Transactional(readOnly = true)
  public List<ClientResponse> findAll() {
    return clientRepository.findAll().stream()
        .sorted(Comparator.comparing(Client::getCreatedAt).reversed())
        .map(ClientResponse::from)
        .toList();
  }

  /**
   * Creates a customer.
   *
   * @param request customer payload.
   * @return created customer.
   */
  @Transactional
  public ClientResponse create(ClientRequest request) {
    if (clientRepository.existsByEmailIgnoreCase(request.email())) {
      throw new BusinessException("Ja existe um cliente com este e-mail.");
    }

    Client client = new Client(
        request.name().trim(),
        request.email().trim().toLowerCase(),
        request.address() == null ? "" : request.address().trim(),
        request.phone().trim(),
        request.status()
    );

    return ClientResponse.from(clientRepository.save(client));
  }

  /**
   * Updates a customer.
   *
   * @param id customer identifier.
   * @param request updated values.
   * @return updated customer.
   */
  @Transactional
  public ClientResponse update(Long id, ClientRequest request) {
    Client client = clientRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Cliente nao encontrado."));

    clientRepository.findByEmailIgnoreCase(request.email())
        .filter(existing -> !existing.getId().equals(id))
        .ifPresent(existing -> {
          throw new BusinessException("Ja existe outro cliente com este e-mail.");
        });

    client.setName(request.name().trim());
    client.setEmail(request.email().trim().toLowerCase());
    client.setAddress(request.address() == null ? "" : request.address().trim());
    client.setPhone(request.phone().trim());
    client.setStatus(request.status());
    return ClientResponse.from(client);
  }

  /**
   * Deletes a customer.
   *
   * @param id customer identifier.
   */
  @Transactional
  public void delete(Long id) {
    if (!clientRepository.existsById(id)) {
      throw new NotFoundException("Cliente nao encontrado.");
    }

    clientRepository.deleteById(id);
  }
}
