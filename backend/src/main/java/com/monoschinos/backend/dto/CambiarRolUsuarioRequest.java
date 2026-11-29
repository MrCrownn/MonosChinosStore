package com.monoschinos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CambiarRolUsuarioRequest(
        @NotBlank(message = "El rol es obligatorio")
        @Pattern(regexp = "(?i)admin|user", message = "El rol debe ser admin o user")
        String rol
) {
}
