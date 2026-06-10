package com.casasocial.casasocial.service;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.model.Usuario;
import com.casasocial.casasocial.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository repo;
    private final CasaSocialService casaService;
    private final PasswordEncoder encoder;

    public UsuarioService(UsuarioRepository repo, CasaSocialService casaService, PasswordEncoder encoder) {
        this.repo = repo;
        this.casaService = casaService;
        this.encoder = encoder;
    }

    public List<Dtos.UsuarioResponse> findAll() {
        return repo.findAll().stream()
                .filter(u -> u.getRol() != Usuario.Rol.SUPERADMIN)
                .map(this::toResponse).toList();
    }

    public Dtos.UsuarioResponse crear(Dtos.CrearUsuarioRequest request) {
        if (repo.existsByUsername(request.getUsername()))
            throw new RuntimeException("El username ya existe");

        Usuario u = new Usuario();
        u.setUsername(request.getUsername());
        u.setPassword(encoder.encode(request.getPassword()));
        u.setNombre(request.getNombre());
        u.setRol(Usuario.Rol.ADMIN);
        if (request.getCasaSocialId() != null)
            u.setCasaSocial(casaService.getEntity(request.getCasaSocialId()));
        return toResponse(repo.save(u));
    }

    public Dtos.UsuarioResponse actualizar(Long id, Dtos.CrearUsuarioRequest request) {
        Usuario u = repo.findById(id).orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        u.setNombre(request.getNombre());
        if (request.getPassword() != null && !request.getPassword().isBlank())
            u.setPassword(encoder.encode(request.getPassword()));
        if (request.getCasaSocialId() != null)
            u.setCasaSocial(casaService.getEntity(request.getCasaSocialId()));
        return toResponse(repo.save(u));
    }

    public void toggleActivo(Long id) {
        Usuario u = repo.findById(id).orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        u.setActivo(!u.isActivo());
        repo.save(u);
    }

    private Dtos.UsuarioResponse toResponse(Usuario u) {
        Long casaId = u.getCasaSocial() != null ? u.getCasaSocial().getId() : null;
        String casaNombre = u.getCasaSocial() != null ? u.getCasaSocial().getNombre() : null;
        return new Dtos.UsuarioResponse(u.getId(), u.getUsername(), u.getNombre(),
                u.getRol().name(), casaId, casaNombre, u.isActivo());
    }
}