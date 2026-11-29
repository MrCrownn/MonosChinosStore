package com.monoschinos.backend.controller;

import com.monoschinos.backend.dto.CambiarClaveRequest;
import com.monoschinos.backend.dto.LoginRequest;
import com.monoschinos.backend.dto.LoginResponse;
import com.monoschinos.backend.dto.RegistroRequest;
import com.monoschinos.backend.dto.UsuarioResponse;
import com.monoschinos.backend.service.AuthService;
import com.monoschinos.backend.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UsuarioService usuarioService;

    public AuthController(AuthService authService, UsuarioService usuarioService) {
        this.authService = authService;
        this.usuarioService = usuarioService;
    }

    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest
    ) {
        return authService.login(request, servletRequest.getRemoteAddr());
    }

    /** Registro publico: crea siempre una cuenta con rol user. */
    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponse> registrar(@Valid @RequestBody RegistroRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.registrar(request));
    }

    @GetMapping("/me")
    public UsuarioResponse me(Authentication authentication) {
        return authService.actual(authentication);
    }

    @PutMapping("/me/clave")
    public ResponseEntity<Void> cambiarMiClave(
            Authentication authentication,
            @Valid @RequestBody CambiarClaveRequest request
    ) {
        usuarioService.cambiarMiClave(authentication, request);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
