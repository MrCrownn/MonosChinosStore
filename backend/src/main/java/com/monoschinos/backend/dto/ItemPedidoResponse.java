package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.ItemPedido;

public record ItemPedidoResponse(
        Long id,
        String nombre,
        Integer precio,
        Integer cantidad
) {
    public static ItemPedidoResponse desde(ItemPedido i) {
        return new ItemPedidoResponse(i.getProductoId(), i.getNombre(), i.getPrecio(), i.getCantidad());
    }
}
