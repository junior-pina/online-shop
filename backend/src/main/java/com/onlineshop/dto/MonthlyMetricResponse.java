package com.onlineshop.dto;

import java.math.BigDecimal;

/**
 * Monthly dashboard metric.
 *
 * @param month short month label.
 * @param customers number of new customers.
 * @param sales number of sales.
 * @param revenue monthly revenue.
 */
public record MonthlyMetricResponse(String month, long customers, long sales, BigDecimal revenue) {
}
