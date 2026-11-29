package com.monoschinos.backend.security;

import com.monoschinos.backend.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limita los intentos de login por IP + usuario para frenar la fuerza bruta.
 *
 * El estado vive en memoria, suficiente para una sola instancia (la EC2 del
 * laboratorio). Si algun dia se usan varias instancias, hay que moverlo a
 * Redis o a la base de datos.
 */
@Service
public class LoginRateLimiter {

    /** Tope de entradas para que un atacante no agote la memoria. */
    private static final int MAX_ENTRADAS = 10_000;

    private final int maxFallos;
    private final Duration ventana;
    private final Duration bloqueo;
    private final Map<String, Registro> registros = new ConcurrentHashMap<>();

    public LoginRateLimiter(
            @Value("${app.login.max-intentos:5}") int maxFallos,
            @Value("${app.login.ventana-minutos:15}") long ventanaMinutos,
            @Value("${app.login.bloqueo-minutos:15}") long bloqueoMinutos
    ) {
        this.maxFallos = Math.max(1, maxFallos);
        this.ventana = Duration.ofMinutes(Math.max(1, ventanaMinutos));
        this.bloqueo = Duration.ofMinutes(Math.max(1, bloqueoMinutos));
    }

    /** Lanza 429 si la combinacion IP + usuario esta bloqueada. */
    public void verificar(String ip, String usuario) {
        String clave = clave(ip, usuario);
        Registro registro = registros.get(clave);
        if (registro == null) {
            return;
        }

        Instant ahora = Instant.now();

        if (registro.bloqueoHasta != null) {
            if (registro.bloqueoHasta.isAfter(ahora)) {
                long segundos = Duration.between(ahora, registro.bloqueoHasta).toSeconds();
                long minutos = Math.max(1, (segundos + 59) / 60);
                throw new ApiException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Demasiados intentos fallidos. Vuelve a intentarlo en "
                                + minutos + " minuto(s)."
                );
            }
            registros.remove(clave, registro);
        }
    }

    /** Cuenta un intento fallido y aplica el bloqueo al llegar al maximo. */
    public void registrarFallo(String ip, String usuario) {
        Instant ahora = Instant.now();
        depurar(ahora);

        registros.compute(clave(ip, usuario), (k, registro) -> {
            Registro actual = registro;

            if (actual == null || actual.desde == null
                    || Duration.between(actual.desde, ahora).compareTo(ventana) > 0) {
                actual = new Registro();
                actual.desde = ahora;
            }

            actual.fallos++;

            if (actual.fallos >= maxFallos) {
                actual.fallos = 0;
                actual.desde = ahora;
                actual.bloqueoHasta = ahora.plus(bloqueo);
            }

            return actual;
        });
    }

    /** Se llama cuando el login es correcto. */
    public void limpiar(String ip, String usuario) {
        registros.remove(clave(ip, usuario));
    }

    private String clave(String ip, String usuario) {
        String direccion = ip == null || ip.isBlank() ? "desconocida" : ip;
        String nombre = usuario == null ? "" : usuario.trim().toLowerCase(Locale.ROOT);
        return direccion + "|" + nombre;
    }

    private void depurar(Instant ahora) {
        if (registros.size() < MAX_ENTRADAS) {
            return;
        }

        registros.entrySet().removeIf(entrada -> expirado(entrada.getValue(), ahora));

        if (registros.size() >= MAX_ENTRADAS) {
            registros.clear();
        }
    }

    private boolean expirado(Registro registro, Instant ahora) {
        if (registro.bloqueoHasta != null) {
            return !registro.bloqueoHasta.isAfter(ahora);
        }
        return registro.desde == null
                || Duration.between(registro.desde, ahora).compareTo(ventana) > 0;
    }

    private static final class Registro {
        private int fallos;
        private Instant desde;
        private Instant bloqueoHasta;
    }
}
