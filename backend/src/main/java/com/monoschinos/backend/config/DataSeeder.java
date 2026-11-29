package com.monoschinos.backend.config;

import com.monoschinos.backend.model.Categoria;
import com.monoschinos.backend.model.EstadoPedido;
import com.monoschinos.backend.model.ItemPedido;
import com.monoschinos.backend.model.Pedido;
import com.monoschinos.backend.model.Producto;
import com.monoschinos.backend.model.ProductoImagen;
import com.monoschinos.backend.model.Rol;
import com.monoschinos.backend.model.Usuario;
import com.monoschinos.backend.repository.CategoriaRepository;
import com.monoschinos.backend.repository.PedidoRepository;
import com.monoschinos.backend.repository.ProductoImagenRepository;
import com.monoschinos.backend.repository.ProductoRepository;
import com.monoschinos.backend.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.time.Instant;

/**
 * Carga inicial de datos desde resources/seed/db.json.
 * Solo inserta en las tablas que estan vacias, por lo que se puede
 * ejecutar varias veces sin duplicar informacion.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ObjectMapper objectMapper;
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final PedidoRepository pedidoRepository;
    private final ProductoImagenRepository productoImagenRepository;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.admin-password:}")
    private String adminPassword;

    @Value("${app.seed.demo-password:}")
    private String demoPassword;

    public DataSeeder(
            ObjectMapper objectMapper,
            PasswordEncoder passwordEncoder,
            UsuarioRepository usuarioRepository,
            CategoriaRepository categoriaRepository,
            ProductoRepository productoRepository,
            PedidoRepository pedidoRepository,
            ProductoImagenRepository productoImagenRepository
    ) {
        this.objectMapper = objectMapper;
        this.passwordEncoder = passwordEncoder;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.pedidoRepository = pedidoRepository;
        this.productoImagenRepository = productoImagenRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (!seedEnabled) {
            return;
        }

        ClassPathResource recurso = new ClassPathResource("seed/db.json");
        if (!recurso.exists()) {
            log.warn("No se encontro seed/db.json; no se cargaran datos iniciales");
            return;
        }

        JsonNode root;
        try (InputStream entrada = recurso.getInputStream()) {
            root = objectMapper.readTree(entrada);
        }

        sembrarUsuarios(root.path("usuarios"));
        sembrarCategorias(root.path("categorias"));
        sembrarProductos(root.path("productos"));
        sembrarPedidos(root.path("pedidos"));
        sembrarGaleriaInicial();
        completarFechaRegistro();
    }

    private void sembrarUsuarios(JsonNode usuarios) {
        if (usuarioRepository.count() > 0) {
            return;
        }

        for (JsonNode nodo : usuarios) {
            boolean esAdmin = "admin".equalsIgnoreCase(texto(nodo, "rol"));

            Usuario usuario = new Usuario();
            usuario.setUsuario(texto(nodo, "usuario"));
            usuario.setNombre(texto(nodo, "nombre"));
            usuario.setEmail(texto(nodo, "email"));
            usuario.setClave(passwordEncoder.encode(claveInicial(esAdmin, texto(nodo, "clave"))));
            usuario.setRol(esAdmin ? Rol.ADMIN : Rol.USER);
            usuario.setActivo(nodo.path("activo").asBoolean(true));
            usuario.setFechaRegistro(Instant.now());
            usuarioRepository.save(usuario);
        }

        log.info("Datos iniciales: {} usuarios creados", usuarioRepository.count());
    }

    /**
     * Permite definir por entorno la clave del admin y de los usuarios demo,
     * para no publicar las claves del seed/db.json en un sitio accesible.
     */
    private String claveInicial(boolean esAdmin, String claveDelSeed) {
        String configurada = esAdmin ? adminPassword : demoPassword;

        if (configurada != null && !configurada.isBlank()) {
            return configurada.trim();
        }

        if (esAdmin) {
            log.warn("El admin se crea con la clave del seed. "
                    + "Define APP_SEED_ADMIN_PASSWORD antes de desplegar en AWS.");
        }

        return claveDelSeed;
    }

    private void sembrarCategorias(JsonNode categorias) {
        if (categoriaRepository.count() > 0) {
            return;
        }

        for (JsonNode nodo : categorias) {
            Categoria categoria = new Categoria();
            categoria.setNombre(texto(nodo, "nombre"));
            categoria.setImg(texto(nodo, "img"));
            categoriaRepository.save(categoria);
        }

        log.info("Datos iniciales: {} categorias creadas", categoriaRepository.count());
    }

    private void sembrarProductos(JsonNode productos) {
        if (productoRepository.count() > 0) {
            return;
        }

        for (JsonNode nodo : productos) {
            Producto producto = new Producto();
            producto.setCodigo(texto(nodo, "codigo"));
            producto.setNombre(texto(nodo, "nombre"));
            producto.setCategoria(texto(nodo, "categoria"));
            producto.setPrecio(nodo.path("precio").asInt());
            producto.setPrecioAnt(nodo.path("precioAnt").asInt());
            producto.setStock(nodo.path("stock").asInt());
            producto.setActivo(nodo.path("activo").asBoolean(true));
            producto.setDesc(texto(nodo, "desc"));
            producto.setImg(texto(nodo, "img"));
            producto.setMarca(texto(nodo, "marca"));
            productoRepository.save(producto);
        }

        log.info("Datos iniciales: {} productos creados", productoRepository.count());
    }

    private void sembrarPedidos(JsonNode pedidos) {
        if (pedidoRepository.count() > 0) {
            return;
        }

        for (JsonNode nodo : pedidos) {
            Pedido pedido = new Pedido();
            pedido.setUsuario(valorODefecto(texto(nodo, "usuario"), "invitado"));
            pedido.setCliente(texto(nodo, "cliente"));
            pedido.setEmail(texto(nodo, "email"));
            pedido.setDireccion(texto(nodo, "direccion"));
            pedido.setMetodoPago(texto(nodo, "metodoPago"));
            pedido.setSubtotal(nodo.path("subtotal").asInt());
            pedido.setEnvio(nodo.path("envio").asInt());
            pedido.setTotal(nodo.path("total").asInt());
            pedido.setFecha(fecha(nodo.path("fecha").asString()));

            try {
                pedido.setEstado(EstadoPedido.parse(texto(nodo, "estado")));
            } catch (IllegalArgumentException ex) {
                pedido.setEstado(EstadoPedido.PENDIENTE);
            }

            for (JsonNode item : nodo.path("items")) {
                String nombre = texto(item, "nombre");
                Long productoId = item.path("id").asLong();

                Producto producto = productoRepository.findFirstByNombre(nombre).orElse(null);
                if (producto != null) {
                    productoId = producto.getId();
                }

                ItemPedido linea = new ItemPedido();
                linea.setProductoId(productoId);
                linea.setNombre(nombre);
                linea.setPrecio(item.path("precio").asInt());
                linea.setCantidad(item.path("cantidad").asInt());
                pedido.agregarItem(linea);
            }

            pedidoRepository.save(pedido);
        }

        log.info("Datos iniciales: {} pedidos creados", pedidoRepository.count());
    }

    private void sembrarGaleriaInicial() {
        if (productoImagenRepository.count() > 0) {
            return;
        }

        for (Producto producto : productoRepository.findAllByOrderByIdAsc()) {
            if (producto.getImg() == null || producto.getImg().isBlank()) {
                continue;
            }

            ProductoImagen imagen = new ProductoImagen();
            imagen.setProducto(producto);
            imagen.setUrl(producto.getImg());
            imagen.setTipo("PORTADA");
            imagen.setOptimizacion("Original");
            imagen.setOrden(0);
            productoImagenRepository.save(imagen);
        }

        log.info("Datos iniciales: galeria iniciada con la imagen principal de cada producto");
    }

    private void completarFechaRegistro() {        for (Usuario usuario : usuarioRepository.findAll()) {
            if (usuario.getFechaRegistro() == null) {
                usuario.setFechaRegistro(Instant.now());
                usuarioRepository.save(usuario);
            }
        }
    }

    private String texto(JsonNode nodo, String campo) {
        return nodo.path(campo).asString("").trim();
    }    private String valorODefecto(String valor, String defecto) {
        return valor == null || valor.isBlank() ? defecto : valor;
    }

    private Instant fecha(String valor) {
        try {
            return Instant.parse(valor);
        } catch (RuntimeException ex) {
            return Instant.now();
        }
    }
}
