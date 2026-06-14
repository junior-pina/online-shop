package com.onlineshop.dto;

import com.onlineshop.entity.ClientStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Payload for creating or editing a customer.
 *
 * @param name customer name.
 * @param email unique customer e-mail.
 * @param address optional address.
 * @param phone contact phone.
 * @param status customer status.
 */
public record ClientRequest(
    @NotBlank @Size(max = 140) String name,
    @NotBlank @Email String email,
    @Size(max = 220) String address,
    @NotBlank @Size(max = 32) String phone,
    @NotNull ClientStatus status
) {
}
