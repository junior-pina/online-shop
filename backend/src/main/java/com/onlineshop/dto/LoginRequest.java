package com.onlineshop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Login payload sent by the React application.
 *
 * @param email account e-mail.
 * @param password raw password typed by the user.
 */
public record LoginRequest(
    @NotBlank @Email String email,
    @NotBlank String password
) {
}
