package com.monoschinos.backend.service;

import com.monoschinos.backend.dto.AuditoriaResponse;
import com.monoschinos.backend.model.Auditoria;
import com.monoschinos.backend.repository.AuditoriaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.util.List;

@Service
public class AuditoriaService {

    private static final Logger log = LoggerFactory.getLogger(AuditoriaService.class);

    private final AuditoriaRepository auditoriaRepository;
    private final TransactionTemplate transaccion;

    public AuditoriaService(
            AuditoriaRepository auditoriaRepository,
            PlatformTransactionManager transactionManager
    ) {
        this.auditoriaRepository = auditoriaRepository;
        this.transaccion = new TransactionTemplate(transactionManager);
        this.transaccion.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    /**
     * Registra una accion usando el usuario autenticado actual.
     */
    public void registrar(String accion, String entidad, Long entidadId, String detalle) {
        registrar(usuarioActual(), accion, entidad, entidadId, detalle);
    }

    /**
     * Variante para login/registro, donde todavia no hay usuario autenticado
     * o queremos dejar explicito el usuario afectado.
     */
    public void registrar(String usuario, String accion, String entidad, Long entidadId, String detalle) {
        try {
            transaccion.executeWithoutResult(estado -> {
                Auditoria auditoria = new Auditoria();
                auditoria.setUsuario(usuario);
                auditoria.setAccion(accion);
                auditoria.setEntidad(entidad);
                auditoria.setEntidadId(entidadId);
                auditoria.setDetalle(recortar(detalle));
                auditoria.setFecha(Instant.now());
                auditoriaRepository.save(auditoria);
            });
        } catch (Exception ex) {
            // La auditoria nunca debe romper la operacion principal.
            log.warn("No se pudo guardar la auditoria: {}", ex.getMessage());
        }
    }

    public List<AuditoriaResponse> listar(String usuario, String entidad, String accion) {
        return auditoriaRepository.buscar(
                        normalizar(usuario),
                        normalizar(entidad),
                        normalizar(accion),
                        PageRequest.of(0, 300)
                )
                .stream()
                .map(AuditoriaResponse::desde)
                .toList();
    }

    private String usuarioActual() {
        Authentication autenticacion = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacion == null || !autenticacion.isAuthenticated()
                || autenticacion instanceof AnonymousAuthenticationToken) {
            return null;
        }
        return autenticacion.getName();
    }

    private String normalizar(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    private String recortar(String detalle) {
        if (detalle == null) {
            return null;
        }
        return detalle.length() > 1200 ? detalle.substring(0, 1200) : detalle;
    }
}
