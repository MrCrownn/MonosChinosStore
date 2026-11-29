package com.monoschinos.backend.repository;

import com.monoschinos.backend.model.Auditoria;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {

    @Query("""
            select a from Auditoria a
            where (:usuario is null or lower(a.usuario) like lower(concat('%', :usuario, '%')))
              and (:entidad is null or lower(a.entidad) like lower(concat('%', :entidad, '%')))
              and (:accion is null or lower(a.accion) like lower(concat('%', :accion, '%')))
            order by a.fecha desc
            """)
    List<Auditoria> buscar(
            @Param("usuario") String usuario,
            @Param("entidad") String entidad,
            @Param("accion") String accion,
            Pageable pageable
    );
}
