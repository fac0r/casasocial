package com.casasocial.casasocial.service;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.model.Usuario;
import com.casasocial.casasocial.repository.UsuarioRepository;
import com.casasocial.casasocial.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public AuthService(UsuarioRepository usuarioRepo, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.usuarioRepo = usuarioRepo;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
    }

    public Dtos.LoginResponse login(Dtos.LoginRequest request) {
        Usuario usuario = usuarioRepo.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!usuario.isActivo()) throw new RuntimeException("Usuario inactivo");

        if (!encoder.matches(request.getPassword(), usuario.getPassword()))
            throw new RuntimeException("Contraseña incorrecta");

        String token = jwtUtil.generateToken(usuario.getUsername(), usuario.getRol().name());

        Long casaId = usuario.getCasaSocial() != null ? usuario.getCasaSocial().getId() : null;
        String casaNombre = usuario.getCasaSocial() != null ? usuario.getCasaSocial().getNombre() : null;

        return new Dtos.LoginResponse(token, usuario.getUsername(), usuario.getNombre(),
                usuario.getRol().name(), casaId, casaNombre);
    }
}