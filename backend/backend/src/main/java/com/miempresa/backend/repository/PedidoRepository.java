package com.miempresa.backend.repository;

import com.miempresa.backend.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    boolean existsByClienteId(Long clienteId);
    boolean existsByProductoId(Long productoId);
}
