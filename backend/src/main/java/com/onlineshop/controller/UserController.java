package com.onlineshop.controller;

import com.onlineshop.dto.UserRequest;
import com.onlineshop.dto.UserResponse;
import com.onlineshop.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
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
 * Administrative endpoints for user management.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

  private final UserService userService;

  /**
   * Creates the controller.
   *
   * @param userService user service.
   */
  public UserController(UserService userService) {
    this.userService = userService;
  }

  /**
   * Lists users.
   *
   * @return all users.
   */
  @GetMapping
  public List<UserResponse> findAll() {
    return userService.findAll();
  }

  /**
   * Creates a user.
   *
   * @param request payload.
   * @return created user.
   */
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse create(@Valid @RequestBody UserRequest request) {
    return userService.create(request);
  }

  /**
   * Updates a user.
   *
   * @param id user id.
   * @param request payload.
   * @return updated user.
   */
  @PutMapping("/{id}")
  public UserResponse update(@PathVariable UUID id, @Valid @RequestBody UserRequest request) {
    return userService.update(id, request);
  }

  /**
   * Deletes a user.
   *
   * @param id user id.
   */
  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable UUID id) {
    userService.delete(id);
  }
}
