package com.monoschinos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ProductoRequest(
        @NotBlank(message = "El codigo es obligatorio")
        @Size(max = 40, message = "El codigo no puede superar 40 caracteres")
        String codigo,

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 150, message = "El nombre no puede superar 150 caracteres")
        String nombre,

        @NotBlank(message = "La categoria es obligatoria")
        @Size(max = 60, message = "La categoria no puede superar 60 caracteres")
        String categoria,

        @NotNull(message = "El precio es obligatorio")
        @Positive(message = "El precio debe ser mayor que 0")
        Integer precio,

        @NotNull(message = "El precio anterior es obligatorio")
        @PositiveOrZero(message = "El precio anterior no puede ser negativo")
        Integer precioAnt,

        @NotNull(message = "El stock es obligatorio")
        @PositiveOrZero(message = "El stock no puede ser negativo")
        Integer stock,

        @NotNull(message = "El campo activo es obligatorio")
        Boolean activo,

        @Size(max = 2000, message = "La descripcion no puede superar 2000 caracteres")
        String desc,

        @Size(max = 1500, message = "La imagen no puede superar 1500 caracteres")
        String img,

        @Size(max = 200, message = "La marca no puede superar 200 caracteres")
        String marca
) {
}
