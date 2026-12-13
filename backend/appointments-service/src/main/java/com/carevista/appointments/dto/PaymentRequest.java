package com.carevista.appointments.dto;
import com.carevista.appointments.model.PaymentMethod;
public record PaymentRequest(Long appointmentId, PaymentMethod paymentMethod) {}
