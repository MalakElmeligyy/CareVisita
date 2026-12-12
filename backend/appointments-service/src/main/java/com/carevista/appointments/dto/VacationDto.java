package com.carevista.appointments.dto;
import java.time.LocalDate;
public record VacationDto(Long vacationId, LocalDate startDate, LocalDate endDate, String reason) {}
