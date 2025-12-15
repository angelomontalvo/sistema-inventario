package com.miempresa.backend.controller;

import com.miempresa.backend.model.Transaccion;
import com.miempresa.backend.repository.TransaccionRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/transacciones")
@CrossOrigin(origins = "http://localhost:4200")
public class TransaccionController {

    private final TransaccionRepository transaccionRepository;

    public TransaccionController(TransaccionRepository transaccionRepository) {
        this.transaccionRepository = transaccionRepository;
    }

    @GetMapping
    public List<Transaccion> listar() {
        return transaccionRepository.findAll();
    }

    @PostMapping
    public Transaccion agregar(@RequestBody Transaccion transaccion) {
        return transaccionRepository.save(transaccion);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        transaccionRepository.deleteById(id);
    }
}

