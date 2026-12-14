package com.carevista.doctors.dto; import jakarta.validation.constraints.*; public record ReviewUpdateRequest(@Min(1) @Max(5) int rating,@Size(max=1200) String comment) {}
