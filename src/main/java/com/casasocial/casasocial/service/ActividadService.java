package com.casasocial.casasocial.service;

import com.casasocial.casasocial.dto.Dtos;
import com.casasocial.casasocial.model.Actividad;
import com.casasocial.casasocial.model.Actividad.DiaSemana;
import com.casasocial.casasocial.model.CasaSocial;
import com.casasocial.casasocial.repository.ActividadRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ActividadService {

    private final ActividadRepository repo;
    private final CasaSocialService casaService;

    public ActividadService(ActividadRepository repo, CasaSocialService casaService) {
        this.repo = repo;
        this.casaService = casaService;
    }

    public List<Dtos.ActividadResponse> findByCasa(Long casaId) {
        return repo.findByCasaSocialIdAndActivaTrue(casaId).stream().map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findByDia(String dia) {
        return repo.findByDiaAndActivaTrue(DiaSemana.valueOf(dia.toUpperCase()))
                .stream().map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findByCasaYDia(Long casaId, String dia) {
        return repo.findByCasaSocialIdAndDiaAndActivaTrue(casaId, DiaSemana.valueOf(dia.toUpperCase()))
                .stream().map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findByNombre(String nombre) {
        return repo.findByNombreContainingIgnoreCaseAndActivaTrue(nombre)
                .stream().map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findByBarrio(String barrio) {
        return repo.findByBarrioAndActivaTrue(barrio).stream().map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findByLocalidad(String localidad) {
        return repo.findByLocalidadAndActivaTrue(localidad).stream().map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findAll() {
        return repo.findAll().stream()
                .filter(Actividad::isActiva)
                .map(this::toResponse).toList();
    }

    public List<Dtos.ActividadResponse> findAllAdmin(Long casaId) {
        return repo.findByCasaSocialId(casaId).stream().map(this::toResponse).toList();
    }

    public Dtos.ActividadResponse crear(Dtos.ActividadRequest request) {
        Actividad a = new Actividad();
        mapear(request, a);
        return toResponse(repo.save(a));
    }

    public Dtos.ActividadResponse actualizar(Long id, Dtos.ActividadRequest request) {
        Actividad a = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Actividad no encontrada"));
        mapear(request, a);
        return toResponse(repo.save(a));
    }

    public void toggleActiva(Long id) {
        Actividad a = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Actividad no encontrada"));
        a.setActiva(!a.isActiva());
        repo.save(a);
    }

    public void eliminar(Long id) {
        repo.deleteById(id);
    }

    private void mapear(Dtos.ActividadRequest req, Actividad a) {
        CasaSocial casa = casaService.getEntity(req.getCasaSocialId());
        a.setCasaSocial(casa);
        a.setNombre(req.getNombre());
        a.setDescripcion(req.getDescripcion());
        a.setResponsable(req.getResponsable());
        a.setDia(DiaSemana.valueOf(req.getDia().toUpperCase()));
        a.setHoraInicio(req.getHoraInicio());
        a.setHoraFin(req.getHoraFin());
    }

    public Dtos.ActividadResponse toResponse(Actividad a) {
        return new Dtos.ActividadResponse(
                a.getId(),
                a.getCasaSocial().getId(),
                a.getCasaSocial().getNombre(),
                a.getCasaSocial().getBarrio(),
                a.getCasaSocial().getLocalidad(),
                a.getNombre(),
                a.getDescripcion(),
                a.getResponsable(),
                a.getDia().name(),
                a.getHoraInicio(),
                a.getHoraFin(),
                a.isActiva()
        );
    }
}