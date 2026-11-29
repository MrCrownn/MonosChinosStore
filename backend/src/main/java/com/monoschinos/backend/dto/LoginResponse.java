package com.monoschinos.backend.dto;

public record LoginResponse(
        String token,
        String tipo,
        long expira,
        UsuarioResponse usuario
) {
}
