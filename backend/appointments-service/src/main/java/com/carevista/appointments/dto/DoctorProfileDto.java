package com.carevista.appointments.dto;
import java.math.BigDecimal;
public record DoctorProfileDto(Long doctorId, Long userId, String fullName, String specialization,
                               String bio, BigDecimal consultationFee, Double averageRating, Boolean active) {}
