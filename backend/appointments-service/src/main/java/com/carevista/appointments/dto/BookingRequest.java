package com.carevista.appointments.dto;
import com.carevista.appointments.model.PaymentMethod;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
public record BookingRequest(@NotNull @Positive Long doctorId,
                             @NotNull @Future LocalDateTime startTime, @NotNull PaymentMethod paymentMethod) {}
