package com.onlineshop.dto;

import com.onlineshop.entity.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Administrative payload for creating or editing a user.
 *
 * @param name full name.
 * @param email unique e-mail.
 * @param phone contact phone.
 * @param role access role.
 * @param active whether the account can log in.
 * @param password optional initial password for new accounts.
 */
public record UserRequest(
    @NotBlank @Size(min = 3, max = 140) String name,
    @NotBlank @Email String email,
    @NotBlank @Size(max = 32) String phone,
    @NotNull UserRole role,
    boolean active,
    @Size(min = 8, max = 120) String password
) {
}
