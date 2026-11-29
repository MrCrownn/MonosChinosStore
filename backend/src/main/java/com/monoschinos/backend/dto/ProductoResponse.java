package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.Producto;

public record ProductoResponse(
        Long id,
        String codigo,
        String nombre,
        String categoria,
        Integer precio,
        Integer precioAnt,
        Integer stock,
        Boolean activo,
        String desc,
        String img,
        String marca
) {
    public static ProductoResponse desde(Producto p) {
        return new ProductoResponse(
                p.getId(),
                p.getCodigo(),
                p.getNombre(),
                p.getCategoria(),
                p.getPrecio(),
                p.getPrecioAnt(),
                p.getStock(),
                p.isActivo(),
                p.getDesc(),
                p.getImg(),
                p.getMarca()
        );
    }
}
