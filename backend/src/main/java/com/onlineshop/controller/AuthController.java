package com.onlineshop.controller;

import com.onlineshop.dto.AuthResponse;
import com.onlineshop.dto.LoginRequest;
import com.onlineshop.dto.RegisterRequest;
import com.onlineshop.dto.UserResponse;
import com.onlineshop.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Authentication endpoints used by the React login and registration screens.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final UserService userService;

  /**
   * Creates the authentication controller.
   *
   * @param userService user service.
   */
  public AuthController(UserService userService) {
    this.userService = userService;
  }

  /**
   * Authenticates a user and returns a JWT token.
   *
   * @param request login payload.
   * @return authentication response.
   */
  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest request) {
    return userService.login(request);
  }

  /**
   * Registers a new customer account.
   *
   * @param request registration payload.
   * @return created user.
   */
  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse register(@Valid @RequestBody RegisterRequest request) {
    return userService.register(request);
  }
}
