package com.casasocial.casasocial.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

public class Dtos {

    @Data
    public static class LoginRequest {
        private String username;
        private String password;
    }

    @Data
    @AllArgsConstructor
    public static class LoginResponse {
        private String token;
        private String username;
        private String nombre;
        private String rol;
        private Long casaSocialId;
        private String casaSocialNombre;
    }

    @Data
    public static class CrearUsuarioRequest {
        private String username;
        private String password;
        private String nombre;
        private Long casaSocialId;
    }

    @Data
    public static class ActividadRequest {
        private Long casaSocialId;
        private String nombre;
        private String descripcion;
        private String responsable;
        private String dia;
        private Integer horaInicio;
        private Integer horaFin;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ActividadResponse {
        private Long id;
        private Long casaSocialId;
        private String casaSocialNombre;
        private String casaSocialBarrio;
        private String casaSocialLocalidad;
        private String nombre;
        private String descripcion;
        private String responsable;
        private String dia;
        private Integer horaInicio;
        private Integer horaFin;
        private boolean activa;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CasaSocialResponse {
        private Long id;
        private String nombre;
        private String direccion;
        private String barrio;
        private String localidad;
        private String telefono;
        private String email;
        private boolean activa;
    }

    @Data
    public static class CasaSocialRequest {
        private String nombre;
        private String direccion;
        private String barrio;
        private String localidad;
        private String telefono;
        private String email;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class UsuarioResponse {
        private Long id;
        private String username;
        private String nombre;
        private String rol;
        private Long casaSocialId;
        private String casaSocialNombre;
        private boolean activo;
    }
}