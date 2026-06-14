package com.onlineshop.dto;

import com.onlineshop.entity.Client;
import com.onlineshop.entity.ClientStatus;
import java.time.Instant;

/**
 * Customer data returned by the API.
 *
 * @param id customer identifier.
 * @param name customer name.
 * @param email customer e-mail.
 * @param address optional address.
 * @param phone contact phone.
 * @param status customer status.
 * @param createdAt creation timestamp.
 */
public record ClientResponse(
    Long id,
    String name,
    String email,
    String address,
    String phone,
    ClientStatus status,
    Instant createdAt
) {

  /**
   * Maps a customer entity to a response DTO.
   *
   * @param client customer entity.
   * @return response DTO.
   */
  public static ClientResponse from(Client client) {
    return new ClientResponse(
        client.getId(),
        client.getName(),
        client.getEmail(),
        client.getAddress(),
        client.getPhone(),
        client.getStatus(),
        client.getCreatedAt()
    );
  }
}
