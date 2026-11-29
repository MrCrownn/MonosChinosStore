package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.ProductoImagen;

public record ImagenProductoResponse(
        Long id,
        String url,
        String tipo,
        String optimizacion,
        Integer orden
) {
    public static ImagenProductoResponse desde(ProductoImagen imagen) {
        return new ImagenProductoResponse(
                imagen.getId(),
                imagen.getUrl(),
                imagen.getTipo(),
                imagen.getOptimizacion(),
                imagen.getOrden()
        );
    }
}
