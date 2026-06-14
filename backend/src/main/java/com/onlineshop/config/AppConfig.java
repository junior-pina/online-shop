package com.onlineshop.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Shared application beans used by controllers and services.
 */
@Configuration
public class AppConfig {

  /**
   * Creates the password encoder used to store user passwords safely.
   *
   * @return BCrypt encoder instance.
   */
  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  /**
   * Configures browser access from the React development server.
   *
   * @param origins comma-separated list of allowed origins.
   * @return CORS configuration source registered for all API paths.
   */
  @Bean
  public CorsConfigurationSource corsConfigurationSource(
      @Value("${app.cors.allowed-origins}") String origins
  ) {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(List.of(origins.split(",")));
    configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(List.of("*"));
    configuration.setAllowCredentials(false);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
  }

  /**
   * Applies the same CORS rules to Spring MVC controllers.
   *
   * @param origins comma-separated list of allowed origins.
   * @return MVC CORS configurer for browser requests.
   */
  @Bean
  public WebMvcConfigurer corsConfigurer(@Value("${app.cors.allowed-origins}") String origins) {
    return new WebMvcConfigurer() {
      @Override
      public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
            .allowedOrigins(origins.split(","))
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*");
      }
    };
  }

  /**
   * Describes the generated OpenAPI document exposed by springdoc.
   *
   * @return OpenAPI metadata shown in Swagger UI.
   */
  @Bean
  public OpenAPI onlineShopOpenApi() {
    return new OpenAPI()
        .info(new Info()
            .title("Online Shop API")
            .version("0.1.0")
            .description("API REST com entidades persistidas via Spring Data JPA e Hibernate."));
  }
}
