package com.carevista.billing_service.repository;

import com.carevista.billing_service.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("SELECT p FROM Payment p JOIN Invoice i ON p.invoiceId = i.invoiceId WHERE i.patientId = :patientId")
    List<Payment> findByPatientId(@Param("patientId") Long patientId);

    Optional<Payment> findByAppointmentId(Long appointmentId);
}