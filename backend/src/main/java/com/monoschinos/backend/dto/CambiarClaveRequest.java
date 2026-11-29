package com.monoschinos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CambiarClaveRequest(
        @NotBlank(message = "La clave actual es obligatoria")
        String actual,

        @NotBlank(message = "La nueva clave es obligatoria")
        @Size(min = 6, max = 64, message = "La clave debe tener entre 6 y 64 caracteres")
        String nueva
) {
}
