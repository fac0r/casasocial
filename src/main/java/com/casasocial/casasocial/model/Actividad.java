package com.casasocial.casasocial.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "actividades")
public class Actividad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "casa_social_id", nullable = false)
    private CasaSocial casaSocial;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Column(length = 500)
    private String descripcion;

    @Column(length = 100)
    private String responsable;

    // Día de la semana: LUNES, MARTES, MIERCOLES, JUEVES, VIERNES
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private DiaSemana dia;

    // Hora de inicio: 8, 9, 10, 11, 12, 13, 14 (entero, representa la hora)
    @Column(nullable = false)
    private Integer horaInicio;

    // Hora de fin
    @Column(nullable = false)
    private Integer horaFin;

    @Column(nullable = false)
    private boolean activa = true;

    public enum DiaSemana {
        LUNES, MARTES, MIERCOLES, JUEVES, VIERNES
    }
}