package com.casasocial.casasocial.repository;

import com.casasocial.casasocial.model.Actividad;
import com.casasocial.casasocial.model.Actividad.DiaSemana;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ActividadRepository extends JpaRepository<Actividad, Long> {

    List<Actividad> findByCasaSocialIdAndActivaTrue(Long casaSocialId);

    List<Actividad> findByDiaAndActivaTrue(DiaSemana dia);

    List<Actividad> findByCasaSocialIdAndDiaAndActivaTrue(Long casaSocialId, DiaSemana dia);

    @Query("SELECT a FROM Actividad a WHERE a.activa = true AND LOWER(a.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))")
    List<Actividad> findByNombreContainingIgnoreCaseAndActivaTrue(@Param("nombre") String nombre);

    @Query("SELECT a FROM Actividad a JOIN a.casaSocial c WHERE a.activa = true AND c.activa = true AND LOWER(c.barrio) = LOWER(:barrio)")
    List<Actividad> findByBarrioAndActivaTrue(@Param("barrio") String barrio);

    @Query("SELECT a FROM Actividad a JOIN a.casaSocial c WHERE a.activa = true AND c.activa = true AND LOWER(c.localidad) = LOWER(:localidad)")
    List<Actividad> findByLocalidadAndActivaTrue(@Param("localidad") String localidad);

    List<Actividad> findByCasaSocialId(Long casaSocialId);
}