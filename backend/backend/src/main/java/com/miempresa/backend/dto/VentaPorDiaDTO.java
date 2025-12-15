package com.miempresa.backend.dto;

public class VentaPorDiaDTO {
    private String fecha;
    private Double total;

    public VentaPorDiaDTO(String fecha, Double total) {
        this.fecha = fecha;
        this.total = total;
    }

    public String getFecha() {
        return fecha;
    }

    public void setFecha(String fecha) {
        this.fecha = fecha;
    }

    public Double getTotal() {
        return total;
    }

    public void setTotal(Double total) {
        this.total = total;
    }
}

