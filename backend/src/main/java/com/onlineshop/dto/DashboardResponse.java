package com.onlineshop.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Aggregated administrative dashboard data.
 *
 * @param totalClients total customer count.
 * @param newClientsThisMonth customers created during the current month.
 * @param totalProducts total product count.
 * @param salesThisMonth sales in the current month.
 * @param monthlyRevenue current month revenue.
 * @param monthlyData chart data by month.
 * @param latestClients newest customers.
 * @param latestSales newest sales.
 * @param topProducts best-selling products.
 */
public record DashboardResponse(
    long totalClients,
    long newClientsThisMonth,
    long totalProducts,
    long salesThisMonth,
    BigDecimal monthlyRevenue,
    List<MonthlyMetricResponse> monthlyData,
    List<ClientResponse> latestClients,
    List<SaleResponse> latestSales,
    List<TopProductResponse> topProducts
) {

  /**
   * Product ranking row used by charts and tables.
   *
   * @param id product identifier.
   * @param name product name.
   * @param category product category.
   * @param sold number of sold units.
   * @param revenue product revenue.
   */
  public record TopProductResponse(Long id, String name, String category, int sold, BigDecimal revenue) {
  }
}
