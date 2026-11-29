package com.monoschinos.backend.service;

import com.monoschinos.backend.dto.ActualizarUsuarioRequest;
import com.monoschinos.backend.dto.CambiarClaveRequest;
import com.monoschinos.backend.dto.CrearUsuarioRequest;
import com.monoschinos.backend.dto.RegistroRequest;
import com.monoschinos.backend.dto.UsuarioResponse;
import com.monoschinos.backend.exception.ApiException;
import com.monoschinos.backend.model.Rol;
import com.monoschinos.backend.model.Usuario;
import com.monoschinos.backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditoriaService auditoriaService;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            AuditoriaService auditoriaService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditoriaService = auditoriaService;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAllByOrderByIdAsc().stream()
                .map(UsuarioResponse::desde)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return UsuarioResponse.desde(buscar(id));
    }

    @Transactional
    public UsuarioResponse registrar(RegistroRequest request) {
        Usuario usuario = crearUsuario(
                request.usuario(),
                request.nombre(),
                request.email(),
                request.clave(),
                Rol.USER,
                true
        );

        auditoriaService.registrar(
                usuario.getUsuario(),
                "USUARIO_REGISTRADO",
                "usuario",
                usuario.getId(),
                "Nueva cuenta registrada: " + usuario.getUsuario()
        );

        return UsuarioResponse.desde(usuario);
    }

    @Transactional
    public UsuarioResponse crear(CrearUsuarioRequest request) {
        Usuario usuario = crearUsuario(
                request.usuario(),
                request.nombre(),
                request.email(),
                request.clave(),
                parseRol(request.rol()),
                request.activo()
        );

        auditoriaService.registrar(
                "USUARIO_CREADO",
                "usuario",
                usuario.getId(),
                "Usuario creado por administrador: " + usuario.getUsuario()
        );

        return UsuarioResponse.desde(usuario);
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, ActualizarUsuarioRequest request) {
        Usuario usuario = buscar(id);

        String nuevoUsuario = request.usuario().trim();
        String nuevoEmail = normalizarEmail(request.email());
        Rol nuevoRol = parseRol(request.rol());
        boolean nuevoActivo = request.activo();

        validarDisponibilidad(nuevoUsuario, nuevoEmail, id);
        protegerUltimoAdmin(usuario, nuevoActivo, nuevoRol);

        usuario.setUsuario(nuevoUsuario);
        usuario.setNombre(request.nombre().trim());
        usuario.setEmail(nuevoEmail);
        usuario.setRol(nuevoRol);
        usuario.setActivo(nuevoActivo);

        usuarioRepository.save(usuario);

        auditoriaService.registrar(
                "USUARIO_ACTUALIZADO",
                "usuario",
                usuario.getId(),
                "Usuario actualizado: " + usuario.getUsuario()
        );

        return UsuarioResponse.desde(usuario);
    }

    @Transactional
    public UsuarioResponse cambiarEstado(Long id, boolean activo) {
        Usuario usuario = buscar(id);
        protegerUltimoAdmin(usuario, activo, usuario.getRol());

        usuario.setActivo(activo);
        usuarioRepository.save(usuario);

        auditoriaService.registrar(
                activo ? "USUARIO_ACTIVADO" : "USUARIO_DESACTIVADO",
                "usuario",
                usuario.getId(),
                "Cuenta " + (activo ? "activada" : "desactivada") + ": " + usuario.getUsuario()
        );

        return UsuarioResponse.desde(usuario);
    }

    @Transactional
    public UsuarioResponse cambiarRol(Long id, String rol) {
        Usuario usuario = buscar(id);
        Rol nuevoRol = parseRol(rol);
        protegerUltimoAdmin(usuario, usuario.isActivo(), nuevoRol);

        usuario.setRol(nuevoRol);
        usuarioRepository.save(usuario);

        auditoriaService.registrar(
                "USUARIO_ROL_CAMBIADO",
                "usuario",
                usuario.getId(),
                "Rol de " + usuario.getUsuario() + " cambiado a " + nuevoRol.name().toLowerCase(Locale.ROOT)
        );

        return UsuarioResponse.desde(usuario);
    }

    @Transactional
    public void resetearClave(Long id, String nuevaClave) {
        Usuario usuario = buscar(id);
        usuario.setClave(passwordEncoder.encode(nuevaClave));
        usuarioRepository.save(usuario);

        auditoriaService.registrar(
                "USUARIO_CLAVE_RESETEADA",
                "usuario",
                usuario.getId(),
                "Clave restablecida para: " + usuario.getUsuario()
        );
    }

    @Transactional
    public void cambiarMiClave(Authentication authentication, CambiarClaveRequest request) {
        Usuario usuario = usuarioRepository.findByUsuarioIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sesion no valida."));

        if (!passwordEncoder.matches(request.actual(), usuario.getClave())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La clave actual no es correcta.");
        }

        usuario.setClave(passwordEncoder.encode(request.nueva()));
        usuarioRepository.save(usuario);

        auditoriaService.registrar(
                "MI_CLAVE_CAMBIADA",
                "usuario",
                usuario.getId(),
                "El usuario cambio su propia clave"
        );
    }

    @Transactional
    public void eliminar(Long id, Authentication authentication) {
        Usuario usuario = buscar(id);

        if (authentication != null && usuario.getUsuario().equalsIgnoreCase(authentication.getName())) {
            throw new ApiException(HttpStatus.CONFLICT, "No puedes eliminar tu propia cuenta.");
        }

        if (usuario.getRol() == Rol.ADMIN && usuario.isActivo()
                && usuarioRepository.countByRolAndActivoTrue(Rol.ADMIN) <= 1) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Debe existir al menos un administrador activo."
            );
        }

        String nombre = usuario.getUsuario();
        usuarioRepository.delete(usuario);

        auditoriaService.registrar(
                "USUARIO_ELIMINADO",
                "usuario",
                id,
                "Usuario eliminado: " + nombre
        );
    }

    private Usuario crearUsuario(
            String usuario,
            String nombre,
            String email,
            String clave,
            Rol rol,
            boolean activo
    ) {
        String usuarioLimpio = usuario.trim();
        String emailLimpio = normalizarEmail(email);

        validarDisponibilidad(usuarioLimpio, emailLimpio, null);

        Usuario nuevo = new Usuario();
        nuevo.setUsuario(usuarioLimpio);
        nuevo.setNombre(nombre.trim());
        nuevo.setEmail(emailLimpio);
        nuevo.setClave(passwordEncoder.encode(clave));
        nuevo.setRol(rol);
        nuevo.setActivo(activo);
        nuevo.setFechaRegistro(Instant.now());

        return usuarioRepository.save(nuevo);
    }

    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado."));
    }

    private void validarDisponibilidad(String usuario, String email, Long id) {
        boolean usuarioOcupado = id == null
                ? usuarioRepository.existsByUsuarioIgnoreCase(usuario)
                : usuarioRepository.existsByUsuarioIgnoreCaseAndIdNot(usuario, id);

        if (usuarioOcupado) {
            throw new ApiException(HttpStatus.CONFLICT, "El nombre de usuario ya esta en uso.");
        }

        boolean emailOcupado = id == null
                ? usuarioRepository.existsByEmailIgnoreCase(email)
                : usuarioRepository.existsByEmailIgnoreCaseAndIdNot(email, id);

        if (emailOcupado) {
            throw new ApiException(HttpStatus.CONFLICT, "El email ya esta registrado.");
        }
    }

    private void protegerUltimoAdmin(Usuario usuario, boolean seguiraActivo, Rol nuevoRol) {
        boolean eraAdminActivo = usuario.getRol() == Rol.ADMIN && usuario.isActivo();
        boolean seraAdminActivo = nuevoRol == Rol.ADMIN && seguiraActivo;

        if (eraAdminActivo && !seraAdminActivo
                && usuarioRepository.countByRolAndActivoTrue(Rol.ADMIN) <= 1) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Debe existir al menos un administrador activo."
            );
        }
    }

    private Rol parseRol(String valor) {
        try {
            return Rol.valueOf(valor.trim().toUpperCase(Locale.ROOT));
        } catch (RuntimeException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El rol debe ser admin o user.");
        }
    }

    private String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
