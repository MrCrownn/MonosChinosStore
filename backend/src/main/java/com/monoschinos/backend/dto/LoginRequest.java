package com.monoschinos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "El usuario o correo es obligatorio")
        @Size(max = 160, message = "El usuario o correo no puede superar 160 caracteres")
        String usuario,

        @NotBlank(message = "La clave es obligatoria")
        @Size(max = 64, message = "La clave no puede superar 64 caracteres")
        String clave
) {
}
