package com.carevista.appointments.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record PaymentResponse(Long paymentId, Long appointmentId, BigDecimal amount,
                              String paymentMethod, String status, LocalDateTime paidAt) {}
