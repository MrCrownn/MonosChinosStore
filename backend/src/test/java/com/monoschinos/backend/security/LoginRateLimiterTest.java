package com.monoschinos.backend.security;

import com.monoschinos.backend.exception.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class LoginRateLimiterTest {

    @Test
    void bloqueaDespuesDeLosIntentosPermitidos() {
        LoginRateLimiter limiter = new LoginRateLimiter(3, 15, 15);

        limiter.registrarFallo("10.0.0.1", "admin");
        limiter.registrarFallo("10.0.0.1", "admin");
        assertDoesNotThrow(() -> limiter.verificar("10.0.0.1", "admin"));

        limiter.registrarFallo("10.0.0.1", "admin");

        ApiException ex = assertThrows(
                ApiException.class,
                () -> limiter.verificar("10.0.0.1", "admin")
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getEstado());
    }

    @Test
    void noAfectaAOtrasIpNiAOtrasCuentas() {
        LoginRateLimiter limiter = new LoginRateLimiter(2, 15, 15);

        limiter.registrarFallo("10.0.0.1", "admin");
        limiter.registrarFallo("10.0.0.1", "admin");

        assertDoesNotThrow(() -> limiter.verificar("10.0.0.2", "admin"));
        assertDoesNotThrow(() -> limiter.verificar("10.0.0.1", "otro"));
    }

    @Test
    void elLoginCorrectoLimpiaLosFallos() {
        LoginRateLimiter limiter = new LoginRateLimiter(2, 15, 15);

        limiter.registrarFallo("10.0.0.1", "admin");
        limiter.registrarFallo("10.0.0.1", "admin");
        limiter.limpiar("10.0.0.1", "admin");

        assertDoesNotThrow(() -> limiter.verificar("10.0.0.1", "admin"));
    }

    @Test
    void elUsuarioNoDistingueMayusculas() {
        LoginRateLimiter limiter = new LoginRateLimiter(1, 15, 15);

        limiter.registrarFallo("10.0.0.1", "Admin");

        assertThrows(ApiException.class, () -> limiter.verificar("10.0.0.1", "ADMIN"));
    }
}
