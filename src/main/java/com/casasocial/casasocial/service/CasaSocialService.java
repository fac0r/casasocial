package com.casasocial.casasocial.service;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.model.CasaSocial;
import com.casasocial.casasocial.repository.CasaSocialRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CasaSocialService {

    private final CasaSocialRepository repo;

    public CasaSocialService(CasaSocialRepository repo) {
        this.repo = repo;
    }

    public List<Dtos.CasaSocialResponse> findAllActivas() {
        return repo.findByActivaTrue().stream().map(this::toResponse).toList();
    }

    public List<Dtos.CasaSocialResponse> findAll() {
        return repo.findAll().stream().map(this::toResponse).toList();
    }

    public Dtos.CasaSocialResponse findById(Long id) {
        return repo.findById(id).map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("Casa social no encontrada"));
    }

    public Dtos.CasaSocialResponse crear(Dtos.CasaSocialRequest request) {
        CasaSocial casa = new CasaSocial();
        mapear(request, casa);
        return toResponse(repo.save(casa));
    }

    public Dtos.CasaSocialResponse actualizar(Long id, Dtos.CasaSocialRequest request) {
        CasaSocial casa = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Casa social no encontrada"));
        mapear(request, casa);
        return toResponse(repo.save(casa));
    }

    public void toggleActiva(Long id) {
        CasaSocial casa = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Casa social no encontrada"));
        casa.setActiva(!casa.isActiva());
        repo.save(casa);
    }

    private void mapear(Dtos.CasaSocialRequest req, CasaSocial casa) {
        casa.setNombre(req.getNombre());
        casa.setDireccion(req.getDireccion());
        casa.setBarrio(req.getBarrio());
        casa.setLocalidad(req.getLocalidad());
        casa.setTelefono(req.getTelefono());
        casa.setEmail(req.getEmail());
    }

    public Dtos.CasaSocialResponse toResponse(CasaSocial c) {
        return new Dtos.CasaSocialResponse(c.getId(), c.getNombre(), c.getDireccion(),
                c.getBarrio(), c.getLocalidad(), c.getTelefono(), c.getEmail(), c.isActiva());
    }

    public CasaSocial getEntity(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Casa social no encontrada"));
    }
}