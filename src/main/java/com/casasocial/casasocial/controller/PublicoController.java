package com.casasocial.casasocial.controller;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.service.ActividadService;
import com.casasocial.casasocial.service.CasaSocialService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/publico")
public class PublicoController {

    private final ActividadService actividadService;
    private final CasaSocialService casaService;

    public PublicoController(ActividadService actividadService, CasaSocialService casaService) {
        this.actividadService = actividadService;
        this.casaService = casaService;
    }

    @GetMapping("/casas")
    public List<Dtos.CasaSocialResponse> getCasas() {
        return casaService.findAllActivas();
    }

    @GetMapping("/casas/{id}")
    public ResponseEntity<Dtos.CasaSocialResponse> getCasa(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(casaService.findById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/actividades")
    public List<Dtos.ActividadResponse> getActividades(
            @RequestParam(required = false) Long casaId,
            @RequestParam(required = false) String dia,
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) String barrio,
            @RequestParam(required = false) String localidad) {

        if (casaId != null && dia != null) return actividadService.findByCasaYDia(casaId, dia);
        if (casaId != null) return actividadService.findByCasa(casaId);
        if (dia != null) return actividadService.findByDia(dia);
        if (nombre != null) return actividadService.findByNombre(nombre);
        if (barrio != null) return actividadService.findByBarrio(barrio);
        if (localidad != null) return actividadService.findByLocalidad(localidad);
        return actividadService.findAll();
    }
}