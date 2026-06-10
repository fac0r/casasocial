package com.casasocial.casasocial.controller;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.service.CasaSocialService;
import com.casasocial.casasocial.service.UsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/superadmin")
public class SuperAdminController {

    private final UsuarioService usuarioService;
    private final CasaSocialService casaService;

    public SuperAdminController(UsuarioService usuarioService, CasaSocialService casaService) {
        this.usuarioService = usuarioService;
        this.casaService = casaService;
    }

    // ---- USUARIOS ----
    @GetMapping("/usuarios")
    public List<Dtos.UsuarioResponse> getUsuarios() {
        return usuarioService.findAll();
    }

    @PostMapping("/usuarios")
    public ResponseEntity<?> crearUsuario(@RequestBody Dtos.CrearUsuarioRequest request) {
        try {
            return ResponseEntity.ok(usuarioService.crear(request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/usuarios/{id}")
    public ResponseEntity<?> actualizarUsuario(@PathVariable Long id,
                                               @RequestBody Dtos.CrearUsuarioRequest request) {
        try {
            return ResponseEntity.ok(usuarioService.actualizar(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/usuarios/{id}/toggle")
    public ResponseEntity<?> toggleUsuario(@PathVariable Long id) {
        try {
            usuarioService.toggleActivo(id);
            return ResponseEntity.ok(Map.of("ok", true));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ---- CASAS SOCIALES ----
    @GetMapping("/casas")
    public List<Dtos.CasaSocialResponse> getCasas() {
        return casaService.findAll();
    }

    @PostMapping("/casas")
    public ResponseEntity<?> crearCasa(@RequestBody Dtos.CasaSocialRequest request) {
        try {
            return ResponseEntity.ok(casaService.crear(request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/casas/{id}")
    public ResponseEntity<?> actualizarCasa(@PathVariable Long id,
                                            @RequestBody Dtos.CasaSocialRequest request) {
        try {
            return ResponseEntity.ok(casaService.actualizar(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/casas/{id}/toggle")
    public ResponseEntity<?> toggleCasa(@PathVariable Long id) {
        try {
            casaService.toggleActiva(id);
            return ResponseEntity.ok(Map.of("ok", true));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
