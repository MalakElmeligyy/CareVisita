package com.carevista.appointments.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record WorkingHoursDto(
        DayOfWeek dayOfWeek,
        LocalTime startTime,
        LocalTime endTime
) {}
