package com.monoschinos.backend.service;

import com.monoschinos.backend.exception.ApiException;

import com.monoschinos.backend.dto.CategoriaRequest;
import com.monoschinos.backend.dto.CategoriaResponse;

import com.monoschinos.backend.model.Categoria;
import com.monoschinos.backend.model.Producto;
import com.monoschinos.backend.repository.CategoriaRepository;
import com.monoschinos.backend.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final AuditoriaService auditoriaService;

    public CategoriaService(
            CategoriaRepository categoriaRepository,
            ProductoRepository productoRepository,
            AuditoriaService auditoriaService
    ) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.auditoriaService = auditoriaService;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAllByOrderByIdAsc().stream()
                .map(CategoriaResponse::desde)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(Long id) {
        return CategoriaResponse.desde(buscar(id));
    }

    @Transactional
    public CategoriaResponse crear(CategoriaRequest request) {
        if (categoriaRepository.existsByNombreIgnoreCase(request.nombre().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya existe una categoria con ese nombre.");
        }

        Categoria categoria = new Categoria();
        categoria.setNombre(request.nombre().trim());
        categoria.setImg(limpiar(request.img()));

        CategoriaResponse creada = CategoriaResponse.desde(categoriaRepository.save(categoria));
        auditoriaService.registrar(
                "CATEGORIA_CREADA",
                "categoria",
                creada.id(),
                "Categoria creada: " + creada.nombre()
        );
        return creada;
    }

    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest request) {
        Categoria categoria = buscar(id);
        String nombreAnterior = categoria.getNombre();
        String nombreNuevo = request.nombre().trim();

        if (categoriaRepository.existsByNombreIgnoreCaseAndIdNot(nombreNuevo, id)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya existe una categoria con ese nombre.");
        }

        categoria.setNombre(nombreNuevo);
        categoria.setImg(limpiar(request.img()));

        // Al renombrar la categoria se actualizan los productos asociados.
        if (!nombreAnterior.equals(nombreNuevo)) {
            List<Producto> productos = productoRepository.findByCategoria(nombreAnterior);
            productos.forEach(producto -> producto.setCategoria(nombreNuevo));
            productoRepository.saveAll(productos);
        }

        CategoriaResponse actualizada = CategoriaResponse.desde(categoriaRepository.save(categoria));
        auditoriaService.registrar(
                "CATEGORIA_ACTUALIZADA",
                "categoria",
                actualizada.id(),
                "Categoria actualizada: " + actualizada.nombre()
                        + (nombreAnterior.equals(nombreNuevo) ? "" : " (antes: " + nombreAnterior + ")")
        );
        return actualizada;
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria categoria = buscar(id);

        if (productoRepository.existsByCategoria(categoria.getNombre())) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar la categoria porque tiene productos asociados."
            );
        }

        categoriaRepository.delete(categoria);
        auditoriaService.registrar(
                "CATEGORIA_ELIMINADA",
                "categoria",
                id,
                "Categoria eliminada: " + categoria.getNombre()
        );
    }

    private Categoria buscar(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Categoria no encontrada."));
    }

    private String limpiar(String valor) {
        return valor == null ? null : valor.trim();
    }
}
