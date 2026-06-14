package com.onlineshop.dto;

import com.onlineshop.entity.UserAccount;
import com.onlineshop.entity.UserRole;
import java.time.Instant;
import java.util.UUID;

/**
 * Public user data returned by the API without password fields.
 *
 * @param id user identifier.
 * @param name full name.
 * @param email account e-mail.
 * @param phone contact phone.
 * @param role access role.
 * @param active active flag.
 * @param createdAt creation timestamp.
 */
public record UserResponse(
    UUID id,
    String name,
    String email,
    String phone,
    UserRole role,
    boolean active,
    Instant createdAt
) {

  /**
   * Maps an entity to a response DTO.
   *
   * @param user user entity.
   * @return response DTO.
   */
  public static UserResponse from(UserAccount user) {
    return new UserResponse(
        user.getId(),
        user.getName(),
        user.getEmail(),
        user.getPhone(),
        user.getRole(),
        user.isActive(),
        user.getCreatedAt()
    );
  }
}
