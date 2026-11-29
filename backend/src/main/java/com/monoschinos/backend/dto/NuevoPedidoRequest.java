package com.monoschinos.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Se aceptan los mismos campos que envia el frontend actual.
 * Los importes, la fecha, el estado y el usuario autenticado se calculan
 * en el servidor; los valores enviados por el cliente se ignoran.
 */
public record NuevoPedidoRequest(
        String usuario,

        @NotBlank(message = "El nombre del cliente es obligatorio")
        @Size(max = 120, message = "El nombre no puede superar 120 caracteres")
        String cliente,

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no es valido")
        @Size(max = 160, message = "El email no puede superar 160 caracteres")
        String email,

        @NotBlank(message = "La direccion es obligatoria")
        @Size(max = 200, message = "La direccion no puede superar 200 caracteres")
        String direccion,

        @NotBlank(message = "El metodo de pago es obligatorio")
        @Size(max = 40, message = "El metodo de pago no puede superar 40 caracteres")
        String metodoPago,

        @NotEmpty(message = "El pedido debe tener al menos un producto")
        List<@Valid ItemPedidoRequest> items,

        Integer subtotal,
        Integer envio,
        Integer total,
        String fecha,
        String estado
) {
}
