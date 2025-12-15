package com.miempresa.backend.controller;

import com.miempresa.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200") // permite solicitudes desde Angular
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        return usuarioRepository.findByEmailAndPassword(email, password)
                .map(user -> Map.of("message", "Inicio de sesión exitoso", "token", "FAKE_TOKEN_123"))
                .orElse(Map.of("message", "Credenciales inválidas"));
    }
}
