package com.onlineshop.service;

import com.onlineshop.dto.ClientResponse;
import com.onlineshop.dto.DashboardResponse;
import com.onlineshop.dto.MonthlyMetricResponse;
import com.onlineshop.dto.SaleResponse;
import com.onlineshop.entity.Client;
import com.onlineshop.entity.Product;
import com.onlineshop.entity.Sale;
import com.onlineshop.entity.SaleStatus;
import com.onlineshop.repository.ClientRepository;
import com.onlineshop.repository.ProductRepository;
import com.onlineshop.repository.SaleRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Generates metrics and reports for the administrative dashboard.
 */
@Service
public class DashboardService {

  private final ClientRepository clientRepository;
  private final ProductRepository productRepository;
  private final SaleRepository saleRepository;

  /**
   * Creates the dashboard service.
   *
   * @param clientRepository customer persistence.
   * @param productRepository product persistence.
   * @param saleRepository sale persistence.
   */
  public DashboardService(
      ClientRepository clientRepository,
      ProductRepository productRepository,
      SaleRepository saleRepository
  ) {
    this.clientRepository = clientRepository;
    this.productRepository = productRepository;
    this.saleRepository = saleRepository;
  }

  /**
   * Seeds demo sales when the database is empty.
   */
  @Transactional
  public void seedDefaults() {
    if (saleRepository.count() > 0) {
      return;
    }

    LocalDate now = LocalDate.now();
    saleRepository.saveAll(List.of(
        new Sale("PED-1028", "Mariana Costa", now.minusDays(2), 3, new BigDecimal("1289.90"), SaleStatus.PAID),
        new Sale("PED-1027", "Rafael Lima", now.minusDays(3), 1, new BigDecimal("349.50"), SaleStatus.SHIPPED),
        new Sale("PED-1026", "Camila Souza", now.minusDays(4), 5, new BigDecimal("2410.70"), SaleStatus.PAID),
        new Sale("PED-1025", "Lucas Martins", now.minusDays(5), 2, new BigDecimal("799.80"), SaleStatus.PROCESSING),
        new Sale("PED-1024", "Bruna Almeida", now.minusDays(6), 4, new BigDecimal("1749.60"), SaleStatus.PAID),
        new Sale("PED-1019", "Ana Ribeiro", now.minusMonths(1).minusDays(2), 2, new BigDecimal("890.00"), SaleStatus.PAID),
        new Sale("PED-1013", "Diego Ramos", now.minusMonths(2).minusDays(3), 6, new BigDecimal("3210.40"), SaleStatus.SHIPPED),
        new Sale("PED-1008", "Sofia Nunes", now.minusMonths(3).minusDays(4), 1, new BigDecimal("1099.90"), SaleStatus.PAID)
    ));
  }

  /**
   * Builds the complete dashboard response.
   *
   * @return dashboard data.
   */
  @Transactional(readOnly = true)
  public DashboardResponse getDashboard() {
    LocalDate now = LocalDate.now();
    YearMonth currentMonth = YearMonth.from(now);
    List<Client> clients = clientRepository.findAll();
    List<Product> products = productRepository.findAll();
    List<Sale> sales = saleRepository.findAll();

    long newClientsThisMonth = clients.stream()
        .filter(client -> YearMonth.from(client.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate())
            .equals(currentMonth))
        .count();
    List<Sale> currentSales = sales.stream()
        .filter(sale -> YearMonth.from(sale.getSaleDate()).equals(currentMonth))
        .toList();
    BigDecimal monthlyRevenue = currentSales.stream()
        .map(Sale::getTotal)
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    return new DashboardResponse(
        clients.size(),
        newClientsThisMonth,
        products.size(),
        currentSales.size(),
        monthlyRevenue,
        buildMonthlyData(clients, sales),
        clients.stream()
            .sorted(Comparator.comparing(Client::getCreatedAt).reversed())
            .limit(6)
            .map(ClientResponse::from)
            .toList(),
        sales.stream()
            .sorted(Comparator.comparing(Sale::getSaleDate).reversed())
            .limit(6)
            .map(SaleResponse::from)
            .toList(),
        buildTopProducts(products)
    );
  }

  private List<MonthlyMetricResponse> buildMonthlyData(List<Client> clients, List<Sale> sales) {
    int year = LocalDate.now().getYear();
    return java.util.stream.IntStream.rangeClosed(1, 12)
        .mapToObj(monthNumber -> {
          YearMonth month = YearMonth.of(year, monthNumber);
          long customerCount = clients.stream()
              .filter(client -> YearMonth.from(client.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate())
                  .equals(month))
              .count();
          List<Sale> monthlySales = sales.stream()
              .filter(sale -> YearMonth.from(sale.getSaleDate()).equals(month))
              .toList();
          BigDecimal revenue = monthlySales.stream()
              .map(Sale::getTotal)
              .reduce(BigDecimal.ZERO, BigDecimal::add);
          String label = Month.of(monthNumber).getDisplayName(TextStyle.SHORT, new Locale("pt", "BR"));
          return new MonthlyMetricResponse(label, customerCount, monthlySales.size(), revenue);
        })
        .toList();
  }

  private List<DashboardResponse.TopProductResponse> buildTopProducts(List<Product> products) {
    return products.stream()
        .map(product -> {
          int sold = Math.max(12, product.getRatingCount() / 3);
          return new DashboardResponse.TopProductResponse(
              product.getId(),
              product.getTitle(),
              product.getCategory(),
              sold,
              product.getPrice().multiply(BigDecimal.valueOf(sold))
          );
        })
        .sorted(Comparator.comparing(DashboardResponse.TopProductResponse::sold).reversed())
        .limit(6)
        .toList();
  }
}
