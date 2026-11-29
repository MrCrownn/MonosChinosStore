package com.monoschinos.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ActualizarUsuarioRequest(
        @NotBlank(message = "El usuario es obligatorio")
        @Size(max = 30, message = "El usuario no puede superar 30 caracteres")
        String usuario,

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 120, message = "El nombre no puede superar 120 caracteres")
        String nombre,

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no es valido")
        @Size(max = 160, message = "El email no puede superar 160 caracteres")
        String email,

        @NotBlank(message = "El rol es obligatorio")
        @Pattern(regexp = "(?i)admin|user", message = "El rol debe ser admin o user")
        String rol,

        @NotNull(message = "El estado activo es obligatorio")
        Boolean activo
) {
}
