package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.Pedido;

import java.util.List;

public record PedidoResponse(
        Long id,
        String usuario,
        String cliente,
        String email,
        String direccion,
        String metodoPago,
        List<ItemPedidoResponse> items,
        Integer subtotal,
        Integer envio,
        Integer total,
        String fecha,
        String estado
) {
    public static PedidoResponse desde(Pedido p) {
        List<ItemPedidoResponse> items = p.getItems().stream()
                .map(ItemPedidoResponse::desde)
                .toList();

        return new PedidoResponse(
                p.getId(),
                p.getUsuario(),
                p.getCliente(),
                p.getEmail(),
                p.getDireccion(),
                p.getMetodoPago(),
                items,
                p.getSubtotal(),
                p.getEnvio(),
                p.getTotal(),
                p.getFecha().toString(),
                p.getEstado().valor()
        );
    }
}
