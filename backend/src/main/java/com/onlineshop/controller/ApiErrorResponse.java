package com.onlineshop.controller;

import java.time.Instant;
import java.util.Map;

/**
 * Standard error body returned by the API.
 *
 * @param message human-readable error message.
 * @param status HTTP status code.
 * @param timestamp error timestamp.
 * @param fields optional validation errors by field.
 */
public record ApiErrorResponse(String message, int status, Instant timestamp, Map<String, String> fields) {
}
