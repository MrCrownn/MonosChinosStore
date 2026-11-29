package com.monoschinos.backend.repository;

import com.monoschinos.backend.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderByIdAsc();

    Optional<Producto> findFirstByNombre(String nombre);

    List<Producto> findByCategoria(String categoria);

    boolean existsByCategoria(String categoria);

    boolean existsByCodigoIgnoreCase(String codigo);

    boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);
}
