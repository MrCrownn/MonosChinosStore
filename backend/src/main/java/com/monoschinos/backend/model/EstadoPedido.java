package com.monoschinos.backend.model;

import java.util.Locale;

public enum EstadoPedido {
    PENDIENTE,
    ENVIADO,
    ENTREGADO,
    CANCELADO;

    public String valor() {
        return name().toLowerCase(Locale.ROOT);
    }

    public static EstadoPedido parse(String valor) {
        if (valor == null) {
            throw new IllegalArgumentException("El estado es obligatorio");
        }
        return switch (valor.trim().toLowerCase(Locale.ROOT)) {
            case "pendiente" -> PENDIENTE;
            case "enviado" -> ENVIADO;
            case "entregado" -> ENTREGADO;
            case "cancelado" -> CANCELADO;
            default -> throw new IllegalArgumentException("Estado no valido: " + valor);
        };
    }
}
