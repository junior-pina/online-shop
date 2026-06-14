package com.onlineshop.config;

import com.onlineshop.service.DashboardService;
import com.onlineshop.service.ProductService;
import com.onlineshop.service.UserService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Loads demo data required for the project to be usable after the first startup.
 */
@Component
public class DataInitializer implements ApplicationRunner {

  private final UserService userService;
  private final ProductService productService;
  private final DashboardService dashboardService;

  /**
   * Creates the initializer.
   *
   * @param userService user service.
   * @param productService product service.
   * @param dashboardService dashboard service.
   */
  public DataInitializer(UserService userService, ProductService productService, DashboardService dashboardService) {
    this.userService = userService;
    this.productService = productService;
    this.dashboardService = dashboardService;
  }

  /**
   * Seeds the database.
   *
   * @param args startup arguments.
   */
  @Override
  public void run(ApplicationArguments args) {
    userService.seedDefaults();
    productService.seedDefaults();
    dashboardService.seedDefaults();
  }
}
