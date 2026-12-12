package com.carevista.billing_service.controller;

import com.carevista.billing_service.dto.InitiatePaymentRequest;
import com.carevista.billing_service.dto.InvoiceResponse;
import com.carevista.billing_service.dto.PaymentResponse;
import com.carevista.billing_service.service.BillingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @PostMapping("/payments")
    public ResponseEntity<PaymentResponse> initiatePayment(@Valid @RequestBody InitiatePaymentRequest request) {
        PaymentResponse response = billingService.initiatePayment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/payments/{id}/record-cash")
    public ResponseEntity<PaymentResponse> recordCashPayment(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long adminId) {
        Long effectiveAdminId = adminId != null ? adminId : 1L;
        return ResponseEntity.ok(billingService.recordCashPayment(id, effectiveAdminId));
    }

    @PostMapping("/payments/{id}/refund")
    public ResponseEntity<PaymentResponse> refundPayment(@PathVariable Long id) {
        return ResponseEntity.ok(billingService.refundPayment(id));
    }

    @GetMapping("/invoices/me")
    public ResponseEntity<List<InvoiceResponse>> getMyInvoices(
            @RequestHeader(value = "X-User-Id", required = false) Long patientId) {
        Long effectivePatientId = patientId != null ? patientId : 1L;
        return ResponseEntity.ok(billingService.getInvoicesByPatient(effectivePatientId));
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long currentUserId,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        Long effectiveUserId = currentUserId != null ? currentUserId : 1L;
        boolean isAdmin = "ADMIN".equalsIgnoreCase(role);
        return ResponseEntity.ok(billingService.getInvoiceById(id, effectiveUserId, isAdmin));
    }

    @GetMapping("/payments/me")
    public ResponseEntity<List<PaymentResponse>> getMyPayments(
            @RequestHeader(value = "X-User-Id", required = false) Long patientId) {
        Long effectivePatientId = patientId != null ? patientId : 1L;
        return ResponseEntity.ok(billingService.getPaymentsByPatient(effectivePatientId));
    }

    @GetMapping("/payments/{id}")
    public ResponseEntity<PaymentResponse> getPaymentById(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long currentUserId,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        Long effectiveUserId = currentUserId != null ? currentUserId : 1L;
        boolean isAdmin = "ADMIN".equalsIgnoreCase(role);
        return ResponseEntity.ok(billingService.getPaymentById(id, effectiveUserId, isAdmin));
    }

    @GetMapping("/admin/billing")
    public ResponseEntity<List<InvoiceResponse>> getAdminBilling() {
        return ResponseEntity.ok(billingService.getAllBillingInvoices());
    }
}