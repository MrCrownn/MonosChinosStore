package com.monoschinos.backend.service;

import com.monoschinos.backend.exception.ApiException;

import com.monoschinos.backend.dto.ItemPedidoRequest;
import com.monoschinos.backend.dto.NuevoPedidoRequest;
import com.monoschinos.backend.dto.PedidoResponse;

import com.monoschinos.backend.model.EstadoPedido;
import com.monoschinos.backend.model.ItemPedido;
import com.monoschinos.backend.model.Pedido;
import com.monoschinos.backend.model.Producto;
import com.monoschinos.backend.repository.PedidoRepository;
import com.monoschinos.backend.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class PedidoService {

    private static final int ENVIO_GRATIS_DESDE = 50_000;
    private static final int COSTO_ENVIO = 4_990;

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final AuditoriaService auditoriaService;

    public PedidoService(
            PedidoRepository pedidoRepository,
            ProductoRepository productoRepository,
            AuditoriaService auditoriaService
    ) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.auditoriaService = auditoriaService;
    }

    @Transactional
    public PedidoResponse crear(NuevoPedidoRequest request) {
        Pedido pedido = new Pedido();
        pedido.setUsuario(usuarioDelPedido(request));
        pedido.setCliente(request.cliente().trim());
        pedido.setEmail(request.email().trim());
        pedido.setDireccion(request.direccion().trim());
        pedido.setMetodoPago(request.metodoPago().trim());
        pedido.setFecha(Instant.now());
        pedido.setEstado(EstadoPedido.PENDIENTE);

        long subtotal = 0;

        for (ItemPedidoRequest item : request.items()) {
            Producto producto = productoRepository.findById(item.id())
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.BAD_REQUEST,
                            "El producto con id " + item.id() + " no existe."
                    ));

            if (!producto.isActivo()) {
                throw new ApiException(
                        HttpStatus.CONFLICT,
                        "El producto \"" + producto.getNombre() + "\" no esta disponible."
                );
            }

            if (producto.getStock() < item.cantidad()) {
                throw new ApiException(
                        HttpStatus.CONFLICT,
                        "Stock insuficiente para \"" + producto.getNombre() + "\"."
                );
            }

            // Los precios y nombres se toman desde la base de datos, no desde el cliente.
            producto.setStock(producto.getStock() - item.cantidad());

            ItemPedido linea = new ItemPedido();
            linea.setProductoId(producto.getId());
            linea.setNombre(producto.getNombre());
            linea.setPrecio(producto.getPrecio());
            linea.setCantidad(item.cantidad());
            pedido.agregarItem(linea);

            subtotal += (long) producto.getPrecio() * item.cantidad();
        }

        int subtotalInt = Math.toIntExact(subtotal);
        int envio = calcularEnvio(subtotalInt);

        pedido.setSubtotal(subtotalInt);
        pedido.setEnvio(envio);
        pedido.setTotal(subtotalInt + envio);

        pedidoRepository.save(pedido);
        auditoriaService.registrar(
                pedido.getUsuario(),
                "PEDIDO_CREADO",
                "pedido",
                pedido.getId(),
                "Pedido #" + pedido.getId() + " por $" + pedido.getTotal()
        );
        return PedidoResponse.desde(pedido);
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarTodos() {
        return pedidoRepository.findAllByOrderByFechaDesc().stream()
                .map(PedidoResponse::desde)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarMios(String usuario) {
        return pedidoRepository.findByUsuarioOrderByFechaDesc(usuario).stream()
                .map(PedidoResponse::desde)
                .toList();
    }

    @Transactional
    public PedidoResponse cambiarEstado(Long id, String estadoTexto) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Pedido no encontrado."));

        EstadoPedido nuevoEstado;
        try {
            nuevoEstado = EstadoPedido.parse(estadoTexto);
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, ex.getMessage());
        }

        if (pedido.getEstado() == nuevoEstado) {
            return PedidoResponse.desde(pedido);
        }

        if (nuevoEstado == EstadoPedido.CANCELADO) {
            restaurarStock(pedido);
        } else if (pedido.getEstado() == EstadoPedido.CANCELADO) {
            descontarStock(pedido);
        }

        EstadoPedido anterior = pedido.getEstado();
        pedido.setEstado(nuevoEstado);
        auditoriaService.registrar(
                "PEDIDO_ESTADO_CAMBIADO",
                "pedido",
                pedido.getId(),
                "Pedido #" + pedido.getId() + ": " + anterior.valor() + " -> " + nuevoEstado.valor()
        );
        return PedidoResponse.desde(pedido);
    }

    private int calcularEnvio(int subtotal) {
        if (subtotal <= 0) {
            return 0;
        }
        return subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
    }

    private void restaurarStock(Pedido pedido) {
        for (ItemPedido item : pedido.getItems()) {
            productoRepository.findById(item.getProductoId()).ifPresent(producto ->
                    producto.setStock(producto.getStock() + item.getCantidad()));
        }
    }

    private void descontarStock(Pedido pedido) {
        for (ItemPedido item : pedido.getItems()) {
            Producto producto = productoRepository.findById(item.getProductoId())
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.CONFLICT,
                            "No se puede reactivar el pedido: un producto ya no existe."
                    ));

            if (producto.getStock() < item.getCantidad()) {
                throw new ApiException(
                        HttpStatus.CONFLICT,
                        "No se puede reactivar el pedido: stock insuficiente de \""
                                + producto.getNombre() + "\"."
                );
            }
            producto.setStock(producto.getStock() - item.getCantidad());
        }
    }

    private String usuarioDelPedido(NuevoPedidoRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth != null && auth.isAuthenticated()
                && !(auth instanceof AnonymousAuthenticationToken)) {
            return auth.getName();
        }

        String enviado = request.usuario();
        return (enviado == null || enviado.isBlank()) ? "invitado" : enviado.trim();
    }
}
