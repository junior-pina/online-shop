package com.onlineshop.dto;

/**
 * Authentication result returned after login or registration.
 *
 * @param user authenticated user data.
 * @param token signed JWT token.
 */
public record AuthResponse(UserResponse user, String token) {
}
