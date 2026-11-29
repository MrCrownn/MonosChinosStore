package com.monoschinos.backend.service;

import com.monoschinos.backend.dto.ImagenProductoRequest;
import com.monoschinos.backend.dto.ImagenProductoResponse;
import com.monoschinos.backend.exception.ApiException;
import com.monoschinos.backend.model.Producto;
import com.monoschinos.backend.model.ProductoImagen;
import com.monoschinos.backend.repository.ProductoImagenRepository;
import com.monoschinos.backend.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class ProductoImagenService {

    private static final Set<String> TIPOS = Set.of("PORTADA", "BANNER", "GALERIA");

    private final ProductoImagenRepository imagenRepository;
    private final ProductoRepository productoRepository;
    private final AuditoriaService auditoriaService;

    public ProductoImagenService(
            ProductoImagenRepository imagenRepository,
            ProductoRepository productoRepository,
            AuditoriaService auditoriaService
    ) {
        this.imagenRepository = imagenRepository;
        this.productoRepository = productoRepository;
        this.auditoriaService = auditoriaService;
    }

    @Transactional(readOnly = true)
    public List<ImagenProductoResponse> listar(Long productoId) {
        buscarProducto(productoId);
        return imagenRepository.findByProductoIdOrderByOrdenAsc(productoId).stream()
                .map(ImagenProductoResponse::desde)
                .toList();
    }

    @Transactional
    public ImagenProductoResponse crear(Long productoId, ImagenProductoRequest request) {
        Producto producto = buscarProducto(productoId);
        String tipo = normalizarTipo(request.tipo());
        String url = validarUrl(request.url());

        if ("PORTADA".equals(tipo)) {
            quitarPortadaActual(productoId, null);
        }

        ProductoImagen imagen = new ProductoImagen();
        imagen.setProducto(producto);
        imagen.setUrl(url);
        imagen.setTipo(tipo);
        imagen.setOptimizacion(limpiar(request.optimizacion()));
        imagen.setOrden(request.orden() == null ? 0 : request.orden());

        ImagenProductoResponse creada = ImagenProductoResponse.desde(imagenRepository.save(imagen));

        if ("PORTADA".equals(tipo)) {
            producto.setImg(url);
            productoRepository.save(producto);
        }

        auditoriaService.registrar(
                "IMAGEN_PRODUCTO_CREADA",
                "producto_imagen",
                creada.id(),
                "Imagen " + creada.tipo() + " agregada al producto #" + productoId
        );
        return creada;
    }

    @Transactional
    public ImagenProductoResponse actualizar(
            Long productoId,
            Long imagenId,
            ImagenProductoRequest request
    ) {
        Producto producto = buscarProducto(productoId);
        ProductoImagen imagen = imagenRepository.findByIdAndProductoId(imagenId, productoId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Imagen no encontrada."));

        String tipo = normalizarTipo(request.tipo());
        String url = validarUrl(request.url());

        if ("PORTADA".equals(tipo)) {
            quitarPortadaActual(productoId, imagenId);
        }

        imagen.setUrl(url);
        imagen.setTipo(tipo);
        imagen.setOptimizacion(limpiar(request.optimizacion()));
        imagen.setOrden(request.orden() == null ? 0 : request.orden());

        ImagenProductoResponse actualizada = ImagenProductoResponse.desde(imagenRepository.save(imagen));

        if ("PORTADA".equals(tipo)) {
            producto.setImg(url);
            productoRepository.save(producto);
        }

        auditoriaService.registrar(
                "IMAGEN_PRODUCTO_ACTUALIZADA",
                "producto_imagen",
                actualizada.id(),
                "Imagen actualizada en el producto #" + productoId
        );
        return actualizada;
    }

    @Transactional
    public void eliminar(Long productoId, Long imagenId) {
        buscarProducto(productoId);
        ProductoImagen imagen = imagenRepository.findByIdAndProductoId(imagenId, productoId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Imagen no encontrada."));

        boolean eraPortada = "PORTADA".equalsIgnoreCase(imagen.getTipo());
        imagenRepository.delete(imagen);

        // Si se borra la portada, la primera imagen restante pasa a serlo.
        if (eraPortada) {
            List<ProductoImagen> restantes = imagenRepository.findByProductoIdOrderByOrdenAsc(productoId);
            boolean hayPortada = restantes.stream()
                    .anyMatch(restante -> "PORTADA".equalsIgnoreCase(restante.getTipo()));
            if (!hayPortada && !restantes.isEmpty()) {
                ProductoImagen primera = restantes.get(0);
                primera.setTipo("PORTADA");
                imagenRepository.save(primera);

                Producto producto = buscarProducto(productoId);
                producto.setImg(primera.getUrl());
                productoRepository.save(producto);
            }
        }

        auditoriaService.registrar(
                "IMAGEN_PRODUCTO_ELIMINADA",
                "producto_imagen",
                imagenId,
                "Imagen eliminada del producto #" + productoId
        );
    }

    private Producto buscarProducto(Long productoId) {
        return productoRepository.findById(productoId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Producto no encontrado."));
    }

    private void quitarPortadaActual(Long productoId, Long exceptoId) {
        List<ProductoImagen> portadas = imagenRepository.findByProductoIdOrderByOrdenAsc(productoId)
                .stream()
                .filter(imagen -> "PORTADA".equalsIgnoreCase(imagen.getTipo()))
                .filter(imagen -> exceptoId == null || !imagen.getId().equals(exceptoId))
                .toList();

        portadas.forEach(imagen -> imagen.setTipo("GALERIA"));
        imagenRepository.saveAll(portadas);
    }

    private String normalizarTipo(String tipo) {
        String valor = tipo == null ? "" : tipo.trim().toUpperCase(Locale.ROOT);
        if (!TIPOS.contains(valor)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El tipo debe ser PORTADA, BANNER o GALERIA.");
        }
        return valor;
    }

    private String validarUrl(String url) {
        String valor = url == null ? "" : url.trim();
        if (!(valor.startsWith("https://") || valor.startsWith("http://") || valor.startsWith("/"))) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "La URL debe comenzar con https://, http:// o /"
            );
        }
        return valor;
    }

    private String limpiar(String valor) {
        return valor == null ? null : valor.trim();
    }
}
