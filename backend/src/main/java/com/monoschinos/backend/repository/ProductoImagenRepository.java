package com.monoschinos.backend.repository;

import com.monoschinos.backend.model.ProductoImagen;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductoImagenRepository extends JpaRepository<ProductoImagen, Long> {

    List<ProductoImagen> findByProductoIdOrderByOrdenAsc(Long productoId);

    Optional<ProductoImagen> findByIdAndProductoId(Long id, Long productoId);

    boolean existsByProductoIdAndTipoIgnoreCase(Long productoId, String tipo);
}
