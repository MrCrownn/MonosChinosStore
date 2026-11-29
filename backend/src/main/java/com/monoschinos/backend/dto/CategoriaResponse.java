package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.Categoria;

public record CategoriaResponse(
        Long id,
        String nombre,
        String img
) {
    public static CategoriaResponse desde(Categoria c) {
        return new CategoriaResponse(c.getId(), c.getNombre(), c.getImg());
    }
}
