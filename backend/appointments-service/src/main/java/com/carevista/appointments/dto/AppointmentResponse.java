package com.carevista.appointments.dto;
import com.carevista.appointments.model.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record AppointmentResponse(Long appointmentId, Long patientId, Long doctorId,
                                  LocalDateTime startTime, LocalDateTime endTime, Integer duration, AppointmentStatus status,
                                  PaymentMethod paymentMethod, String paymentStatus, BigDecimal consultationFee, LocalDateTime createdAt) {}
