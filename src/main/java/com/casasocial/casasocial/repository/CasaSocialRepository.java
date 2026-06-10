package com.casasocial.casasocial.repository;

import com.casasocial.casasocial.model.CasaSocial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CasaSocialRepository extends JpaRepository<CasaSocial, Long> {
    List<CasaSocial> findByActivaTrue();
    List<CasaSocial> findByBarrioIgnoreCaseAndActivaTrue(String barrio);
    List<CasaSocial> findByLocalidadIgnoreCaseAndActivaTrue(String localidad);
}