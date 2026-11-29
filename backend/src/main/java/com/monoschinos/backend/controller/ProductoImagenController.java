package com.monoschinos.backend.controller;

import com.monoschinos.backend.dto.ImagenProductoRequest;
import com.monoschinos.backend.dto.ImagenProductoResponse;
import com.monoschinos.backend.service.ProductoImagenService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/productos/{productoId}/imagenes")
public class ProductoImagenController {

    private final ProductoImagenService imagenService;

    public ProductoImagenController(ProductoImagenService imagenService) {
        this.imagenService = imagenService;
    }

    @GetMapping
    public List<ImagenProductoResponse> listar(@PathVariable Long productoId) {
        return imagenService.listar(productoId);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ImagenProductoResponse> crear(
            @PathVariable Long productoId,
            @Valid @RequestBody ImagenProductoRequest request
    ) {
        ImagenProductoResponse creada = imagenService.crear(productoId, request);
        return ResponseEntity.created(
                URI.create("/api/productos/" + productoId + "/imagenes/" + creada.id())
        ).body(creada);
    }

    @PutMapping("/{imagenId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ImagenProductoResponse actualizar(
            @PathVariable Long productoId,
            @PathVariable Long imagenId,
            @Valid @RequestBody ImagenProductoRequest request
    ) {
        return imagenService.actualizar(productoId, imagenId, request);
    }

    @DeleteMapping("/{imagenId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long productoId,
            @PathVariable Long imagenId
    ) {
        imagenService.eliminar(productoId, imagenId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
