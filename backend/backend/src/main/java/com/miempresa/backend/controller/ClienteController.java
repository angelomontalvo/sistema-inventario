package com.miempresa.backend.controller;

import com.miempresa.backend.model.Cliente;
import com.miempresa.backend.repository.ClienteRepository;
import com.miempresa.backend.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/clientes")
@CrossOrigin(origins = "*")
public class ClienteController {

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @GetMapping
    public List<Cliente> obtenerTodos() {
        return clienteRepository.findAll();
    }

    @PostMapping
    public Cliente crear(@RequestBody Cliente cliente) {
        return clienteRepository.save(cliente);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cliente> actualizar(@PathVariable Long id, @RequestBody Cliente clienteActualizado) {
        return clienteRepository.findById(id)
            .map(cliente -> {
                cliente.setNombre(clienteActualizado.getNombre());
                cliente.setEmail(clienteActualizado.getEmail());
                cliente.setTelefono(clienteActualizado.getTelefono());
                cliente.setDireccion(clienteActualizado.getDireccion());
                cliente.setTipo(clienteActualizado.getTipo());
                cliente.setCompras(clienteActualizado.getCompras());
                cliente.setPedidos(clienteActualizado.getPedidos());
                return ResponseEntity.ok(clienteRepository.save(cliente));
            })
            .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        if (pedidoRepository.existsByClienteId(id)) {
            // Respuesta JSON válida con mensaje de error
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Este cliente no puede eliminarse porque tiene pedidos asociados."
            ));
        }

        return clienteRepository.findById(id)
            .map(cliente -> {
                clienteRepository.delete(cliente);
                return ResponseEntity.ok().build();
            })
            .orElse(ResponseEntity.notFound().build());
    }
}
