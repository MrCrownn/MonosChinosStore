package com.monoschinos.backend.service;

import com.monoschinos.backend.exception.ApiException;

import com.monoschinos.backend.dto.ProductoRequest;
import com.monoschinos.backend.dto.ProductoResponse;

import com.monoschinos.backend.model.Producto;
import com.monoschinos.backend.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final AuditoriaService auditoriaService;

    public ProductoService(ProductoRepository productoRepository, AuditoriaService auditoriaService) {
        this.productoRepository = productoRepository;
        this.auditoriaService = auditoriaService;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar() {
        return productoRepository.findAllByOrderByIdAsc().stream()
                .map(ProductoResponse::desde)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return ProductoResponse.desde(buscar(id));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest request) {
        if (productoRepository.existsByCodigoIgnoreCase(request.codigo().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "El codigo ya existe. Debe ser unico.");
        }

        Producto producto = new Producto();
        aplicar(producto, request, null);
        ProductoResponse creado = ProductoResponse.desde(productoRepository.save(producto));
        auditoriaService.registrar(
                "PRODUCTO_CREADO",
                "producto",
                creado.id(),
                "Producto creado: " + creado.nombre()
        );
        return creado;
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = buscar(id);

        if (productoRepository.existsByCodigoIgnoreCaseAndIdNot(request.codigo().trim(), id)) {
            throw new ApiException(HttpStatus.CONFLICT, "El codigo ya existe. Debe ser unico.");
        }

        aplicar(producto, request, producto.getPrecio());
        ProductoResponse actualizado = ProductoResponse.desde(productoRepository.save(producto));
        auditoriaService.registrar(
                "PRODUCTO_ACTUALIZADO",
                "producto",
                actualizado.id(),
                "Producto actualizado: " + actualizado.nombre()
        );
        return actualizado;
    }

    @Transactional
    public void eliminar(Long id) {
        Producto producto = buscar(id);
        productoRepository.delete(producto);
        auditoriaService.registrar(
                "PRODUCTO_ELIMINADO",
                "producto",
                id,
                "Producto eliminado: " + producto.getNombre()
        );
    }

    private Producto buscar(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Producto no encontrado."));
    }

    private void aplicar(Producto producto, ProductoRequest request, Integer precioAnteriorSugerido) {
        producto.setCodigo(request.codigo().trim());
        producto.setNombre(request.nombre().trim());
        producto.setCategoria(request.categoria().trim());
        producto.setPrecio(request.precio());

        int precioAnterior = request.precioAnt() == null ? 0 : request.precioAnt();
        if (precioAnterior == 0 && precioAnteriorSugerido != null
                && precioAnteriorSugerido > request.precio()) {
            precioAnterior = precioAnteriorSugerido;
        }
        producto.setPrecioAnt(precioAnterior > request.precio() ? precioAnterior : 0);

        producto.setStock(request.stock());
        producto.setActivo(request.activo());
        producto.setDesc(limpiar(request.desc()));
        producto.setImg(limpiar(request.img()));
        producto.setMarca(limpiar(request.marca()));
    }

    private String limpiar(String valor) {
        return valor == null ? null : valor.trim();
    }
}
