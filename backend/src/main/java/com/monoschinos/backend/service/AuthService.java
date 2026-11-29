package com.monoschinos.backend.service;

import com.monoschinos.backend.dto.LoginRequest;
import com.monoschinos.backend.dto.LoginResponse;
import com.monoschinos.backend.dto.UsuarioResponse;
import com.monoschinos.backend.exception.ApiException;
import com.monoschinos.backend.model.Usuario;
import com.monoschinos.backend.repository.UsuarioRepository;
import com.monoschinos.backend.security.JwtService;
import com.monoschinos.backend.security.LoginRateLimiter;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditoriaService auditoriaService;
    private final LoginRateLimiter loginRateLimiter;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuditoriaService auditoriaService,
            LoginRateLimiter loginRateLimiter
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditoriaService = auditoriaService;
        this.loginRateLimiter = loginRateLimiter;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request, String ip) {
        String identificador = request.usuario().trim();
        loginRateLimiter.verificar(ip, identificador);

        Optional<Usuario> encontrado = usuarioRepository.findByUsuarioIgnoreCase(identificador)
                .or(() -> usuarioRepository.findByEmailIgnoreCase(identificador));

        if (encontrado.isEmpty()) {
            loginRateLimiter.registrarFallo(ip, identificador);
            auditoriaService.registrar(
                    identificador,
                    "LOGIN_FALLIDO",
                    "usuario",
                    null,
                    "No existe el usuario o correo"
            );
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Usuario/correo o clave incorrectos.");
        }

        Usuario usuario = encontrado.get();

        if (!passwordEncoder.matches(request.clave(), usuario.getClave())) {
            loginRateLimiter.registrarFallo(ip, identificador);
            auditoriaService.registrar(
                    identificador,
                    "LOGIN_FALLIDO",
                    "usuario",
                    usuario.getId(),
                    "Clave incorrecta"
            );
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Usuario/correo o clave incorrectos.");
        }

        if (!usuario.isActivo()) {
            auditoriaService.registrar(
                    identificador,
                    "LOGIN_BLOQUEADO",
                    "usuario",
                    usuario.getId(),
                    "Cuenta desactivada"
            );
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Tu cuenta esta desactivada. Contacta al administrador."
            );
        }

        loginRateLimiter.limpiar(ip, identificador);

        String token = jwtService.generarToken(usuario);
        long expira = System.currentTimeMillis() + jwtService.getExpiracionMs();

        auditoriaService.registrar(
                usuario.getUsuario(),
                "LOGIN_OK",
                "usuario",
                usuario.getId(),
                "Inicio de sesion correcto"
        );

        return new LoginResponse(token, "Bearer", expira, UsuarioResponse.desde(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse actual(Authentication authentication) {
        Usuario usuario = usuarioRepository.findByUsuarioIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sesion no valida."));
        return UsuarioResponse.desde(usuario);
    }
}
