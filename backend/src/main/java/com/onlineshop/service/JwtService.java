package com.onlineshop.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.onlineshop.entity.UserAccount;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Creates compact JWT tokens for authenticated sessions.
 */
@Service
public class JwtService {

  private static final Base64.Encoder BASE64_URL = Base64.getUrlEncoder().withoutPadding();
  private static final long TOKEN_TTL_SECONDS = 60L * 60L * 8L;

  private final ObjectMapper objectMapper;
  private final String secret;

  /**
   * Creates the JWT service.
   *
   * @param objectMapper JSON mapper.
   * @param secret HMAC secret configured for the application.
   */
  public JwtService(ObjectMapper objectMapper, @Value("${app.jwt.secret}") String secret) {
    this.objectMapper = objectMapper;
    this.secret = secret;
  }

  /**
   * Generates an HMAC-SHA256 token containing user identity and role.
   *
   * @param user authenticated user.
   * @return signed JWT token.
   */
  public String createToken(UserAccount user) {
    try {
      long issuedAt = Instant.now().getEpochSecond();
      String header = encodeJson(Map.of("alg", "HS256", "typ", "JWT"));
      String payload = encodeJson(Map.of(
          "sub", user.getId().toString(),
          "name", user.getName(),
          "email", user.getEmail(),
          "role", user.getRole().name(),
          "iat", issuedAt,
          "exp", issuedAt + TOKEN_TTL_SECONDS
      ));
      String signature = sign(header + "." + payload);
      return header + "." + payload + "." + signature;
    } catch (Exception ex) {
      throw new IllegalStateException("Nao foi possivel gerar o token JWT.", ex);
    }
  }

  private String encodeJson(Map<String, Object> value) throws JsonProcessingException {
    return BASE64_URL.encodeToString(objectMapper.writeValueAsBytes(value));
  }

  private String sign(String content) throws Exception {
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    return BASE64_URL.encodeToString(mac.doFinal(content.getBytes(StandardCharsets.UTF_8)));
  }
}
