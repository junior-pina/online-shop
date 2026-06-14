package com.onlineshop.controller;

import com.onlineshop.dto.DashboardResponse;
import com.onlineshop.dto.SaleResponse;
import com.onlineshop.repository.SaleRepository;
import com.onlineshop.service.DashboardService;
import java.util.Comparator;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Report and dashboard endpoints for administrators.
 */
@RestController
@RequestMapping("/api/reports")
public class DashboardController {

  private final DashboardService dashboardService;
  private final SaleRepository saleRepository;

  /**
   * Creates the report controller.
   *
   * @param dashboardService dashboard service.
   * @param saleRepository sale persistence.
   */
  public DashboardController(DashboardService dashboardService, SaleRepository saleRepository) {
    this.dashboardService = dashboardService;
    this.saleRepository = saleRepository;
  }

  /**
   * Returns aggregated dashboard data.
   *
   * @return dashboard response.
   */
  @GetMapping("/dashboard")
  public DashboardResponse dashboard() {
    return dashboardService.getDashboard();
  }

  /**
   * Lists sales for report tables.
   *
   * @return sale list.
   */
  @GetMapping("/sales")
  public List<SaleResponse> sales() {
    return saleRepository.findAll().stream()
        .sorted(Comparator.comparing(com.onlineshop.entity.Sale::getSaleDate).reversed())
        .map(SaleResponse::from)
        .toList();
  }
}
