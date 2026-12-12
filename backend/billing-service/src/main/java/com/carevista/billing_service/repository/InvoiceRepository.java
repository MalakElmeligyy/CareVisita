package com.carevista.billing_service.repository;

import com.carevista.billing_service.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByPatientId(Long patientId);
    Optional<Invoice> findByAppointmentId(Long appointmentId);
}