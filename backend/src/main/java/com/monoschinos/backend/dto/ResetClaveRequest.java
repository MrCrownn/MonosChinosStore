package com.monoschinos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetClaveRequest(
        @NotBlank(message = "La nueva clave es obligatoria")
        @Size(min = 6, max = 64, message = "La clave debe tener entre 6 y 64 caracteres")
        String clave
) {
}
