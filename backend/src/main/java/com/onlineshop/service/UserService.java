package com.onlineshop.service;

import com.onlineshop.dto.AuthResponse;
import com.onlineshop.dto.LoginRequest;
import com.onlineshop.dto.RegisterRequest;
import com.onlineshop.dto.UserRequest;
import com.onlineshop.dto.UserResponse;
import com.onlineshop.entity.Client;
import com.onlineshop.entity.ClientStatus;
import com.onlineshop.entity.UserAccount;
import com.onlineshop.entity.UserRole;
import com.onlineshop.repository.ClientRepository;
import com.onlineshop.repository.UserRepository;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business rules for authentication and user management.
 */
@Service
public class UserService {

  private final UserRepository userRepository;
  private final ClientRepository clientRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  /**
   * Creates the user service.
   *
   * @param userRepository user persistence.
   * @param clientRepository customer persistence.
   * @param passwordEncoder BCrypt encoder.
   * @param jwtService JWT token generator.
   */
  public UserService(
      UserRepository userRepository,
      ClientRepository clientRepository,
      PasswordEncoder passwordEncoder,
      JwtService jwtService
  ) {
    this.userRepository = userRepository;
    this.clientRepository = clientRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  /**
   * Ensures the demo ADMIN and CLIENT accounts exist.
   */
  @Transactional
  public void seedDefaults() {
    ensureUser("Administrador", "admin@onlineshop.com", "(11) 99999-0001", "Admin@123", UserRole.ADMIN);
    ensureUser("Cliente Demo", "cliente@onlineshop.com", "(11) 99999-0002", "Cliente@123", UserRole.CLIENT);
  }

  /**
   * Authenticates a user and returns JWT session data.
   *
   * @param request login request.
   * @return authenticated session.
   */
  @Transactional(readOnly = true)
  public AuthResponse login(LoginRequest request) {
    UserAccount user = userRepository.findByEmailIgnoreCase(normalizeEmail(request.email()))
        .orElseThrow(() -> new BusinessException("E-mail ou senha invalidos."));

    if (!user.isActive() || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
      throw new BusinessException("E-mail ou senha invalidos.");
    }

    return new AuthResponse(UserResponse.from(user), jwtService.createToken(user));
  }

  /**
   * Creates a public customer account.
   *
   * @param request registration request.
   * @return created user.
   */
  @Transactional
  public UserResponse register(RegisterRequest request) {
    if (userRepository.existsByEmailIgnoreCase(normalizeEmail(request.email()))) {
      throw new BusinessException("Ja existe uma conta cadastrada com este e-mail.");
    }

    UserAccount user = new UserAccount(
        request.name().trim(),
        normalizeEmail(request.email()),
        request.phone().trim(),
        passwordEncoder.encode(request.password()),
        UserRole.CLIENT,
        true
    );
    UserAccount saved = userRepository.save(user);
    ensureClientFromUser(saved);
    return UserResponse.from(saved);
  }

  /**
   * Returns all users ordered by newest first.
   *
   * @return users.
   */
  @Transactional(readOnly = true)
  public List<UserResponse> findAll() {
    return userRepository.findAll().stream()
        .sorted(Comparator.comparing(UserAccount::getCreatedAt).reversed())
        .map(UserResponse::from)
        .toList();
  }

  /**
   * Creates an account from the administrative screen.
   *
   * @param request user payload.
   * @return created user.
   */
  @Transactional
  public UserResponse create(UserRequest request) {
    if (request.password() == null || request.password().isBlank()) {
      throw new BusinessException("Informe a senha inicial do usuario.");
    }
    if (userRepository.existsByEmailIgnoreCase(normalizeEmail(request.email()))) {
      throw new BusinessException("Ja existe uma conta cadastrada com este e-mail.");
    }

    UserAccount user = new UserAccount(
        request.name().trim(),
        normalizeEmail(request.email()),
        request.phone().trim(),
        passwordEncoder.encode(request.password()),
        request.role(),
        request.active()
    );
    UserAccount saved = userRepository.save(user);
    ensureClientFromUser(saved);
    return UserResponse.from(saved);
  }

  /**
   * Updates an existing user.
   *
   * @param id user identifier.
   * @param request updated values.
   * @return updated user.
   */
  @Transactional
  public UserResponse update(UUID id, UserRequest request) {
    UserAccount user = userRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Usuario nao encontrado."));

    userRepository.findByEmailIgnoreCase(normalizeEmail(request.email()))
        .filter(existing -> !existing.getId().equals(id))
        .ifPresent(existing -> {
          throw new BusinessException("Ja existe outro usuario com este e-mail.");
        });

    UserRole previousRole = user.getRole();
    boolean previousActive = user.isActive();
    user.setName(request.name().trim());
    user.setEmail(normalizeEmail(request.email()));
    user.setPhone(request.phone().trim());
    user.setRole(request.role());
    user.setActive(request.active());

    ensureAtLeastOneActiveAdmin(user, previousRole, previousActive);
    ensureClientFromUser(user);
    return UserResponse.from(user);
  }

  /**
   * Deletes a user when it does not remove the last active administrator.
   *
   * @param id user identifier.
   */
  @Transactional
  public void delete(UUID id) {
    UserAccount user = userRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Usuario nao encontrado."));

    if (user.getRole() == UserRole.ADMIN
        && user.isActive()
        && userRepository.countByRoleAndActive(UserRole.ADMIN, true) <= 1) {
      throw new BusinessException("Nao e possivel remover o ultimo administrador ativo.");
    }

    userRepository.delete(user);
  }

  private void ensureUser(String name, String email, String phone, String password, UserRole role) {
    if (userRepository.existsByEmailIgnoreCase(email)) {
      return;
    }

    UserAccount user = userRepository.save(new UserAccount(
        name,
        email,
        phone,
        passwordEncoder.encode(password),
        role,
        true
    ));
    ensureClientFromUser(user);
  }

  private void ensureClientFromUser(UserAccount user) {
    if (user.getRole() != UserRole.CLIENT || clientRepository.existsByEmailIgnoreCase(user.getEmail())) {
      return;
    }

    clientRepository.save(new Client(
        user.getName(),
        user.getEmail(),
        "",
        user.getPhone(),
        user.isActive() ? ClientStatus.ACTIVATED : ClientStatus.DEACTIVATED
    ));
  }

  private void ensureAtLeastOneActiveAdmin(UserAccount user, UserRole previousRole, boolean previousActive) {
    boolean changedAdminAvailability = previousRole == UserRole.ADMIN
        && previousActive
        && (user.getRole() != UserRole.ADMIN || !user.isActive());

    if (changedAdminAvailability && userRepository.countByRoleAndActive(UserRole.ADMIN, true) == 0) {
      throw new BusinessException("O sistema precisa manter ao menos um administrador ativo.");
    }
  }

  private String normalizeEmail(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }
}
