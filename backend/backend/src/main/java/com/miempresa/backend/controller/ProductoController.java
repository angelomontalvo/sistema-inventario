package com.miempresa.backend.controller;

import com.miempresa.backend.model.Producto;
import com.miempresa.backend.model.ProductoVenta;
import com.miempresa.backend.repository.ProductoRepository;
import com.miempresa.backend.repository.ProductoVentaRepository;
import com.miempresa.backend.repository.PedidoRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.*;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:4200") // permitir peticiones de Angular
@RestController
@RequestMapping("/productos")
public class ProductoController {

    private final ProductoRepository productoRepository;

    @Autowired
    private ProductoVentaRepository productoVentaRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    public ProductoController(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    // ✅ Obtener todos los productos
    @GetMapping
    public List<Producto> obtenerTodos() {
        return productoRepository.findAll();
    }

    // ✅ Agregar nuevo producto (sin imagen, por defecto)
    @PostMapping
    public Producto agregarProducto(@RequestBody Producto producto) {
        Producto nuevoProducto = productoRepository.save(producto);

        ProductoVenta venta = new ProductoVenta();
        venta.setNombre(nuevoProducto.getNombre());
        venta.setDescripcion(nuevoProducto.getDescripcion());
        venta.setPrecio(nuevoProducto.getPrecio());
        venta.setImagen_url(
            nuevoProducto.getImagenUrl() != null ? nuevoProducto.getImagenUrl() : "/assets/producto_default.jpg"
        );
        venta.setStock(nuevoProducto.getStock());

        productoVentaRepository.save(venta);

        return nuevoProducto;
    }

    // ✅ Agregar producto con imagen (desde formulario con FormData)
    @PostMapping("/con-imagen")
    public ResponseEntity<?> agregarProductoConImagen(
        @RequestParam("nombre") String nombre,
        @RequestParam("descripcion") String descripcion,
        @RequestParam("precio") double precio,
        @RequestParam("stock") int stock,
        @RequestParam("marca") String marca,
        @RequestParam("imagen") MultipartFile imagen
    ) {
        try {
            String nombreArchivo = UUID.randomUUID().toString() + "_" + imagen.getOriginalFilename();
            String rutaAbsoluta = "C:/Users/jose_/Documents/Visual Code/SOLUCIONES WEB/frontend/miapp/public/assets";
            Path ruta = Paths.get(rutaAbsoluta, nombreArchivo);
            Files.copy(imagen.getInputStream(), ruta, StandardCopyOption.REPLACE_EXISTING);
            
            // ✅ Asegúrate de crear la carpeta si no existe
            Files.createDirectories(ruta.getParent());

            Files.copy(imagen.getInputStream(), ruta, StandardCopyOption.REPLACE_EXISTING);

            Producto producto = new Producto();
            producto.setNombre(nombre);
            producto.setDescripcion(descripcion);
            producto.setPrecio(precio);
            producto.setStock(stock);
            producto.setMarca(marca);
            producto.setImagenUrl("/assets/" + nombreArchivo);
            productoRepository.save(producto);

            ProductoVenta venta = new ProductoVenta();
            venta.setNombre(nombre);
            venta.setDescripcion(descripcion);
            venta.setPrecio(precio);
            venta.setStock(stock);
            venta.setImagen_url("/assets/" + nombreArchivo);
            productoVentaRepository.save(venta);

            return ResponseEntity.ok(Map.of("mensaje", "Producto creado con imagen"));

        } catch (Exception e) {
            // Imprime el error en consola y lo devuelve como texto
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error interno: " + e.getMessage());
        }
    }

    // ✅ Actualizar producto existente
    @PutMapping("/{id}")
    public ResponseEntity<Producto> actualizarProducto(@PathVariable int id, @RequestBody Producto productoActualizado) {
        Optional<Producto> optionalProducto = productoRepository.findById((long) id);

        if (optionalProducto.isPresent()) {
            Producto productoExistente = optionalProducto.get();
            productoExistente.setNombre(productoActualizado.getNombre());
            productoExistente.setDescripcion(productoActualizado.getDescripcion());
            productoExistente.setPrecio(productoActualizado.getPrecio());
            productoExistente.setStock(productoActualizado.getStock());
            productoExistente.setMarca(productoActualizado.getMarca());

            Producto productoGuardado = productoRepository.save(productoExistente);

            // Sincronizar también en producto_venta
            Optional<ProductoVenta> ventaExistente = productoVentaRepository.findByNombre(productoExistente.getNombre());

            if (ventaExistente.isPresent()) {
                ProductoVenta venta = ventaExistente.get();
                venta.setDescripcion(productoExistente.getDescripcion());
                venta.setPrecio(productoExistente.getPrecio());
                venta.setStock(productoExistente.getStock());
                productoVentaRepository.save(venta);
            }

            return ResponseEntity.ok(productoGuardado);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // ✅ Eliminar producto
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarProducto(@PathVariable Long id) {

        // ✅ Verificar si el producto está asociado a algún pedido
        if (pedidoRepository.existsByProductoId(id)) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Este producto no puede eliminarse porque está asociado a pedidos existentes."
            ));
        }

        Optional<Producto> optionalProducto = productoRepository.findById(id);

        if (optionalProducto.isPresent()) {
            Producto producto = optionalProducto.get();

            // Eliminar de ProductoVenta por nombre (relación indirecta)
            Optional<ProductoVenta> venta = productoVentaRepository.findByNombre(producto.getNombre());
            venta.ifPresent(productoVentaRepository::delete);

            // Eliminar de Producto (inventario)
            productoRepository.deleteById(id);

            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
