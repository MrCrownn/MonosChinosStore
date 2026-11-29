package com.monoschinos.backend.exception;

import java.util.Map;

public record ErrorResponse(String mensaje, Map<String, String> errores) {

    public static ErrorResponse de(String mensaje) {
        return new ErrorResponse(mensaje, null);
    }
}
