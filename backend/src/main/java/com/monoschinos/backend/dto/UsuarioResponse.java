package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.Usuario;

import java.util.Locale;

public record UsuarioResponse(
        Long id,
        String usuario,
        String nombre,
        String email,
        String rol,
        boolean activo,
        String fechaRegistro
) {
    public static UsuarioResponse desde(Usuario u) {
        return new UsuarioResponse(
                u.getId(),
                u.getUsuario(),
                u.getNombre(),
                u.getEmail(),
                u.getRol().name().toLowerCase(Locale.ROOT),
                u.isActivo(),
                u.getFechaRegistro() == null ? null : u.getFechaRegistro().toString()
        );
    }
}
