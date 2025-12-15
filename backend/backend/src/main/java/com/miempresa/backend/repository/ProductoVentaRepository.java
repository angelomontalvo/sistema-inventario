package com.miempresa.backend.repository;

import com.miempresa.backend.model.ProductoVenta;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProductoVentaRepository extends JpaRepository<ProductoVenta, Long> {
    Optional<ProductoVenta> findByNombre(String nombre);
}

