package com.monoschinos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ImagenProductoRequest(
        @NotBlank(message = "La URL es obligatoria")
        @Size(max = 1500, message = "La URL no puede superar 1500 caracteres")
        String url,

        @NotBlank(message = "El tipo es obligatorio")
        @Pattern(regexp = "(?i)portada|banner|galeria", message = "El tipo debe ser PORTADA, BANNER o GALERIA")
        String tipo,

        @Size(max = 100, message = "La optimizacion no puede superar 100 caracteres")
        String optimizacion,

        @PositiveOrZero(message = "El orden no puede ser negativo")
        Integer orden
) {
}
