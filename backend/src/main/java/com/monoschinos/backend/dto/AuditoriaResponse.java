package com.monoschinos.backend.dto;

import com.monoschinos.backend.model.Auditoria;

public record AuditoriaResponse(
        Long id,
        String usuario,
        String accion,
        String entidad,
        Long entidadId,
        String detalle,
        String fecha
) {
    public static AuditoriaResponse desde(Auditoria a) {
        return new AuditoriaResponse(
                a.getId(),
                a.getUsuario(),
                a.getAccion(),
                a.getEntidad(),
                a.getEntidadId(),
                a.getDetalle(),
                a.getFecha().toString()
        );
    }
}
