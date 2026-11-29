package com.monoschinos.backend.controller;

import com.monoschinos.backend.dto.ActualizarEstadoRequest;
import com.monoschinos.backend.dto.NuevoPedidoRequest;
import com.monoschinos.backend.dto.PedidoResponse;
import com.monoschinos.backend.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    /** Checkout publico: tambien funciona con token para asociar el pedido al usuario. */
    @PostMapping
    public ResponseEntity<PedidoResponse> crear(@Valid @RequestBody NuevoPedidoRequest request) {
        PedidoResponse creado = pedidoService.crear(request);
        return ResponseEntity.created(URI.create("/api/pedidos/" + creado.id())).body(creado);
    }

    /**
     * El admin ve todos los pedidos; un usuario normal solo ve los suyos.
     */
    @GetMapping
    public List<PedidoResponse> listar(Authentication authentication) {
        boolean esAdmin = authentication.getAuthorities().stream()
                .anyMatch(autoridad -> "ROLE_ADMIN".equals(autoridad.getAuthority()));

        return esAdmin
                ? pedidoService.listarTodos()
                : pedidoService.listarMios(authentication.getName());
    }

    @GetMapping("/mios")
    public List<PedidoResponse> mios(Authentication authentication) {
        return pedidoService.listarMios(authentication.getName());
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    public PedidoResponse cambiarEstado(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarEstadoRequest request
    ) {
        return pedidoService.cambiarEstado(id, request.estado());
    }

    /** Alias compatible con el frontend anterior (PATCH /api/pedidos/{id}). */
    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PedidoResponse cambiarEstadoAlias(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarEstadoRequest request
    ) {
        return pedidoService.cambiarEstado(id, request.estado());
    }
}
