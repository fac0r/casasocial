package com.casasocial.casasocial.controller;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.model.Usuario;
import com.casasocial.casasocial.repository.UsuarioRepository;
import com.casasocial.casasocial.service.ActividadService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ActividadService actividadService;
    private final UsuarioRepository usuarioRepo;

    public AdminController(ActividadService actividadService, UsuarioRepository usuarioRepo) {
        this.actividadService = actividadService;
        this.usuarioRepo = usuarioRepo;
    }

    // Obtener actividades de la casa del admin (o todas si es SUPERADMIN)
    @GetMapping("/actividades")
    public ResponseEntity<List<Dtos.ActividadResponse>> getActividades(
            @RequestParam(required = false) Long casaId,
            Authentication auth) {
        Usuario usuario = usuarioRepo.findByUsername(auth.getName()).orElseThrow();
        Long idCasa = resolveCasaId(usuario, casaId);
        if (idCasa == null) return ResponseEntity.badRequest().build();
        return ResponseEntity.ok(actividadService.findAllAdmin(idCasa));
    }

    @PostMapping("/actividades")
    public ResponseEntity<?> crear(@RequestBody Dtos.ActividadRequest request, Authentication auth) {
        try {
            Usuario usuario = usuarioRepo.findByUsername(auth.getName()).orElseThrow();
            // Admin solo puede crear en su casa
            if (usuario.getRol() == Usuario.Rol.ADMIN) {
                if (usuario.getCasaSocial() == null ||
                        !usuario.getCasaSocial().getId().equals(request.getCasaSocialId())) {
                    return ResponseEntity.status(403).body(Map.of("error", "No tenés permiso para esta casa social"));
                }
            }
            return ResponseEntity.ok(actividadService.crear(request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/actividades/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id,
                                        @RequestBody Dtos.ActividadRequest request,
                                        Authentication auth) {
        try {
            Usuario usuario = usuarioRepo.findByUsername(auth.getName()).orElseThrow();
            if (usuario.getRol() == Usuario.Rol.ADMIN) {
                if (usuario.getCasaSocial() == null ||
                        !usuario.getCasaSocial().getId().equals(request.getCasaSocialId())) {
                    return ResponseEntity.status(403).body(Map.of("error", "No tenés permiso para esta casa social"));
                }
            }
            return ResponseEntity.ok(actividadService.actualizar(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/actividades/{id}/toggle")
    public ResponseEntity<?> toggleActiva(@PathVariable Long id) {
        try {
            actividadService.toggleActiva(id);
            return ResponseEntity.ok(Map.of("ok", true));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/actividades/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        actividadService.eliminar(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    private Long resolveCasaId(Usuario usuario, Long paramCasaId) {
        if (usuario.getRol() == Usuario.Rol.SUPERADMIN) return paramCasaId;
        return usuario.getCasaSocial() != null ? usuario.getCasaSocial().getId() : null;
    }
}
