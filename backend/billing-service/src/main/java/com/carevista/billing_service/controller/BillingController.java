package com.carevista.billing_service.controller;

import com.carevista.billing_service.dto.InitiatePaymentRequest;
import com.carevista.billing_service.dto.InvoiceResponse;
import com.carevista.billing_service.dto.PaymentResponse;
import com.carevista.billing_service.service.BillingService; import com.carevista.billing_service.security.UserPrincipal; import org.springframework.security.core.annotation.AuthenticationPrincipal; import org.springframework.beans.factory.annotation.Value;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BillingController {

    private final BillingService billingService; private final String internalKey;
    public BillingController(BillingService billingService,@Value("${app.internal.service-key}") String internalKey) { this.billingService=billingService; this.internalKey=internalKey; }
    private void requireInternal(String key){if(key==null||!key.equals(internalKey))throw new org.springframework.web.server.ResponseStatusException(HttpStatus.FORBIDDEN,"Internal service authentication required");}

    @PostMapping("/payments")
    public ResponseEntity<PaymentResponse> initiatePayment(@RequestHeader(value="X-Internal-Service-Key",required=false) String key,@Valid @RequestBody InitiatePaymentRequest request) {
        requireInternal(key); PaymentResponse response = billingService.initiatePayment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/payments/{id}/record-cash")
    public ResponseEntity<PaymentResponse> recordCashPayment(
            @PathVariable Long id,@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(billingService.recordCashPayment(id, principal.userId()));
    }

    @PostMapping("/payments/{id}/refund")
    public ResponseEntity<PaymentResponse> refundPayment(@PathVariable Long id,@RequestHeader(value="X-Internal-Service-Key",required=false) String key) {
        requireInternal(key); return ResponseEntity.ok(billingService.refundPayment(id));
    }

    @GetMapping("/invoices/me")
    public ResponseEntity<List<InvoiceResponse>> getMyInvoices(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(billingService.getInvoicesByPatient(principal.userId()));
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable Long id,@AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin="ADMIN".equals(principal.role()); return ResponseEntity.ok(billingService.getInvoiceById(id,principal.userId(),isAdmin));
    }

    @GetMapping("/payments/me")
    public ResponseEntity<List<PaymentResponse>> getMyPayments(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(billingService.getPaymentsByPatient(principal.userId()));
    }

    @GetMapping("/payments/{id}")
    public ResponseEntity<PaymentResponse> getPaymentById(
            @PathVariable Long id,@AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin="ADMIN".equals(principal.role()); return ResponseEntity.ok(billingService.getPaymentById(id,principal.userId(),isAdmin));
    }

    @GetMapping("/admin/billing")
    public ResponseEntity<List<PaymentResponse>> getAdminBilling() {
        return ResponseEntity.ok(billingService.getAllPayments());
    }
}