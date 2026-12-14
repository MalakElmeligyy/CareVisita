package com.carevista.appointments.security;
public record CurrentUser(Long userId, String role, Long doctorId) {}
