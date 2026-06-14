package com.onlineshop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Public registration payload for customer accounts.
 *
 * @param name full name.
 * @param email unique e-mail.
 * @param phone contact phone.
 * @param password raw password to be hashed.
 */
public record RegisterRequest(
    @NotBlank @Size(min = 3, max = 140) String name,
    @NotBlank @Email String email,
    @NotBlank @Pattern(regexp = "^\\(?\\d{2}\\)?\\s?\\d{4,5}-?\\d{4}$") String phone,
    @NotBlank @Size(min = 8, max = 120) String password
) {
}
