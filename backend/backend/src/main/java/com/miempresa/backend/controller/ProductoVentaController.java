package com.miempresa.backend.controller;

import com.miempresa.backend.model.ProductoVenta;
import com.miempresa.backend.repository.ProductoVentaRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/producto_venta")
@CrossOrigin(origins = "http://localhost:4200")
public class ProductoVentaController {

    private final ProductoVentaRepository repo;

    public ProductoVentaController(ProductoVentaRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<ProductoVenta> listarProductosVenta() {
        return repo.findAll();
    }
}

