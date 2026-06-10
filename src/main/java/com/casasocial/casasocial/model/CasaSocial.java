package com.casasocial.casasocial.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "casas_sociales")
public class CasaSocial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Column(length = 200)
    private String direccion;

    @Column(length = 100)
    private String barrio;

    @Column(length = 100)
    private String localidad;

    @Column(length = 15)
    private String telefono;

    @Column(length = 200)
    private String email;

    @Column(nullable = false)
    private boolean activa = true;

    @OneToMany(mappedBy = "casaSocial", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Actividad> actividades;
}