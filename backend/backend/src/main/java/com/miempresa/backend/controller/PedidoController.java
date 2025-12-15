package com.miempresa.backend.controller;
import com.miempresa.backend.dto.VentaPorDiaDTO;

import com.miempresa.backend.model.Cliente;
import com.miempresa.backend.model.Pedido;
import com.miempresa.backend.model.Producto;
import com.miempresa.backend.model.Transaccion;

import com.miempresa.backend.repository.ClienteRepository;
import com.miempresa.backend.repository.PedidoRepository;
import com.miempresa.backend.repository.ProductoRepository;
import com.miempresa.backend.repository.ProductoVentaRepository;
import com.miempresa.backend.repository.TransaccionRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/pedidos")
@CrossOrigin(origins = "http://localhost:4200")
public class PedidoController {

    private final PedidoRepository pedidoRepo;
    private final ClienteRepository clienteRepo;
    private final ProductoRepository productoRepo;
    private final ProductoVentaRepository productoVentaRepo;
    private final TransaccionRepository transaccionRepo;

    public PedidoController(
            PedidoRepository pedidoRepo,
            ClienteRepository clienteRepo,
            ProductoRepository productoRepo,
            ProductoVentaRepository productoVentaRepo,
            TransaccionRepository transaccionRepo
    ) {
        this.pedidoRepo = pedidoRepo;
        this.clienteRepo = clienteRepo;
        this.productoRepo = productoRepo;
        this.productoVentaRepo = productoVentaRepo;
        this.transaccionRepo = transaccionRepo;
    }

    @GetMapping
    public List<Pedido> listarPedidos() {
        return pedidoRepo.findAll();
    }

    @PostMapping
    public ResponseEntity<Pedido> crearPedido(@RequestBody Pedido pedido) {
        Cliente cliente = clienteRepo.findById(pedido.getCliente().getId())
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        Producto producto = productoRepo.findById(pedido.getProducto().getId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (producto.getStock() < pedido.getCantidad()) {
            throw new RuntimeException("Stock insuficiente");
        }

        producto.setStock(producto.getStock() - pedido.getCantidad());
        productoRepo.save(producto);

        productoVentaRepo.findByNombre(producto.getNombre()).ifPresent(venta -> {
            venta.setStock(producto.getStock());
            productoVentaRepo.save(venta);
        });

        cliente.setCompras(cliente.getCompras() + 1);
        cliente.setPedidos(cliente.getPedidos() + pedido.getCantidad());
        clienteRepo.save(cliente);

        pedido.setCliente(cliente);
        pedido.setProducto(producto);
        pedido.setFecha(LocalDate.now());
        pedido.setEstado("Pendiente");

        return ResponseEntity.ok(pedidoRepo.save(pedido));
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        pedidoRepo.deleteById(id);
    }

    @PutMapping("/{id}/cancelar")
    public ResponseEntity<?> cancelarPedido(@PathVariable Long id) {
        Pedido pedido = pedidoRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));

        if (!"Pendiente".equals(pedido.getEstado())) {
            return ResponseEntity.badRequest().body("Solo se pueden cancelar pedidos pendientes.");
        }

        Producto producto = pedido.getProducto();
        producto.setStock(producto.getStock() + pedido.getCantidad());
        productoRepo.save(producto);

        productoVentaRepo.findByNombre(producto.getNombre()).ifPresent(venta -> {
            venta.setStock(venta.getStock() + pedido.getCantidad());
            productoVentaRepo.save(venta);
        });

        pedido.setEstado("Cancelado");
        pedidoRepo.save(pedido);

        return ResponseEntity.ok(pedido);
    }

    @PutMapping("/{id}/entregar")
    public ResponseEntity<?> marcarComoEntregado(@PathVariable Long id) {
        Pedido pedido = pedidoRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));

        if (!pedido.getEstado().equals("Pendiente")) {
            return ResponseEntity.badRequest().body("Solo se pueden marcar como entregados los pedidos pendientes.");
        }

        pedido.setEstado("Entregado");
        pedidoRepo.save(pedido);

        // Registrar ingreso automáticamente
        Transaccion transaccion = new Transaccion();
        transaccion.setTipo("ingreso");
        transaccion.setDescripcion("Venta de " + pedido.getProducto().getNombre());
        transaccion.setMonto(pedido.getProducto().getPrecio() * pedido.getCantidad());
        transaccion.setFecha(LocalDate.now());

        transaccionRepo.save(transaccion);

        return ResponseEntity.ok(pedido);
    }
    
    @GetMapping("/ventas-por-dia")
    public List<VentaPorDiaDTO> obtenerVentasPorDia() {
        return pedidoRepo.findAll().stream()
            .filter(p -> "Entregado".equals(p.getEstado()))
            .collect(Collectors.groupingBy(
                p -> p.getFecha().toString(), // Agrupa por fecha (yyyy-MM-dd)
                Collectors.summingDouble(p -> p.getProducto().getPrecio() * p.getCantidad())
            ))
            .entrySet().stream()
            .map(entry -> new VentaPorDiaDTO(entry.getKey(), entry.getValue()))
            .sorted((a, b) -> a.getFecha().compareTo(b.getFecha()))
            .collect(Collectors.toList());
    }
}
