
package com.carevista.billing_service.service;

import com.carevista.billing_service.dto.InitiatePaymentRequest;
import com.carevista.billing_service.dto.InvoiceResponse;
import com.carevista.billing_service.dto.PaymentResponse;
import com.carevista.billing_service.entity.Invoice;
import com.carevista.billing_service.entity.Payment;
import com.carevista.billing_service.enums.InvoiceStatus;
import com.carevista.billing_service.enums.PaymentMethod;
import com.carevista.billing_service.enums.PaymentStatus;
import com.carevista.billing_service.repository.InvoiceRepository;
import com.carevista.billing_service.repository.PaymentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BillingService {

	private final InvoiceRepository invoiceRepository;
	private final PaymentRepository paymentRepository;

	public BillingService(
			InvoiceRepository invoiceRepository,
			PaymentRepository paymentRepository) {

		this.invoiceRepository = invoiceRepository;
		this.paymentRepository = paymentRepository;
	}

	// Initiate Payment
	@Transactional
	public PaymentResponse initiatePayment(
			InitiatePaymentRequest request) {

		if (request.getAmount() == null ||
				request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {

			throw new ResponseStatusException(
					HttpStatus.BAD_REQUEST,
					"Payment amount must be greater than zero"
			);
		}

		if (request.getPaymentMethod() == null) {
			throw new ResponseStatusException(
					HttpStatus.BAD_REQUEST,
					"Payment method is required"
			);
		}

		Payment existingPayment =
				paymentRepository.findByAppointmentId(
						request.getAppointmentId()
				).orElse(null);

		if (existingPayment != null) {

			if (existingPayment.getStatus() == PaymentStatus.PAID) {
				throw new ResponseStatusException(
						HttpStatus.CONFLICT,
						"A successful payment already exists"
				);
			}

			if (existingPayment.getStatus() == PaymentStatus.REFUNDED) {
				throw new ResponseStatusException(
						HttpStatus.CONFLICT,
						"This appointment has already been refunded"
				);
			}

			if (existingPayment.getStatus() == PaymentStatus.CANCELLED) {
				throw new ResponseStatusException(
						HttpStatus.CONFLICT,
						"This payment was cancelled"
				);
			}
		}

		Invoice invoice = invoiceRepository
				.findByAppointmentId(request.getAppointmentId())
				.orElseGet(() -> {

					Invoice newInvoice = new Invoice();

					newInvoice.setAppointmentId(
							request.getAppointmentId()
					);

					newInvoice.setPatientId(request.getPatientId());
					newInvoice.setDoctorId(request.getDoctorId());
					newInvoice.setAmount(request.getAmount());
					newInvoice.setStatus(InvoiceStatus.UNPAID);

					return invoiceRepository.save(newInvoice);
				});

		if (!invoice.getPatientId().equals(request.getPatientId()) ||
				!invoice.getDoctorId().equals(request.getDoctorId())) {

			throw new ResponseStatusException(
					HttpStatus.CONFLICT,
					"Appointment details do not match the existing invoice"
			);
		}

		if (invoice.getAmount().compareTo(request.getAmount()) != 0) {
			throw new ResponseStatusException(
					HttpStatus.CONFLICT,
					"Payment amount does not match invoice amount"
			);
		}

		if (invoice.getStatus() == InvoiceStatus.PAID ||
				invoice.getStatus() == InvoiceStatus.REFUNDED) {

			throw new ResponseStatusException(
					HttpStatus.CONFLICT,
					"Invoice is not eligible for payment"
			);
		}

		Payment payment = existingPayment != null
				? existingPayment : new Payment();

		payment.setAppointmentId(request.getAppointmentId());
		payment.setInvoiceId(invoice.getInvoiceId());
		payment.setMethod(request.getPaymentMethod());
		payment.setAmount(invoice.getAmount());

		payment.setTransactionReference(
				"SIM-" + UUID.randomUUID()
						.toString()
						.substring(0, 8)
						.toUpperCase()
		);

		payment.setPaidAt(null);
		payment.setRefundedAt(null);
		payment.setRecordedByAdminId(null);

		if (request.getPaymentMethod() ==
				PaymentMethod.CASH_ON_ARRIVAL) {

			payment.setStatus(PaymentStatus.PENDING);
			invoice.setStatus(InvoiceStatus.UNPAID);

		} else if (Boolean.TRUE.equals(request.getSimulateFailure())) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setPaidAt(null);
            invoice.setStatus(InvoiceStatus.UNPAID);
        } else {
			payment.setStatus(PaymentStatus.PAID);
			payment.setPaidAt(LocalDateTime.now());
			invoice.setStatus(InvoiceStatus.PAID);
		}

		invoiceRepository.save(invoice);

		Payment savedPayment =
				paymentRepository.save(payment);

		return toPaymentResponse(savedPayment);
	}

	// Record Cash Payment
	@Transactional
	public PaymentResponse recordCashPayment(
			Long paymentId,
			Long adminId) {

		Payment payment = paymentRepository.findById(paymentId)
				.orElseThrow(() ->
						new ResponseStatusException(
								HttpStatus.NOT_FOUND,
								"Payment not found"
						)
				);

		if (payment.getMethod() !=
				PaymentMethod.CASH_ON_ARRIVAL) {

			throw new ResponseStatusException(
					HttpStatus.BAD_REQUEST,
					"Only cash payments can be recorded"
			);
		}

		if (payment.getStatus() != PaymentStatus.PENDING) {

			throw new ResponseStatusException(
					HttpStatus.CONFLICT,
					"Only pending payments can be recorded"
			);
		}

		payment.setStatus(PaymentStatus.PAID);
		payment.setRecordedByAdminId(adminId);
		payment.setPaidAt(LocalDateTime.now());

		Invoice invoice = invoiceRepository.findById(
				payment.getInvoiceId()
		).orElseThrow(() ->
				new ResponseStatusException(
						HttpStatus.NOT_FOUND,
						"Related invoice not found"
				)
		);

		invoice.setStatus(InvoiceStatus.PAID);

		invoiceRepository.save(invoice);

		return toPaymentResponse(
				paymentRepository.save(payment)
		);
	}

	// Refund Payment
	@Transactional
	public PaymentResponse refundPayment(Long paymentId) {

		Payment payment = paymentRepository.findById(paymentId)
				.orElseThrow(() ->
						new ResponseStatusException(
								HttpStatus.NOT_FOUND,
								"Payment not found"
						)
				);

		if (payment.getStatus() == PaymentStatus.REFUNDED) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,"Payment has already been refunded");
		}
        if (payment.getMethod()==PaymentMethod.SIMULATED_ONLINE && payment.getStatus()==PaymentStatus.PENDING) {
            payment.setStatus(PaymentStatus.CANCELLED);
            Invoice pendingInvoice=invoiceRepository.findById(payment.getInvoiceId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Related invoice not found"));
            pendingInvoice.setStatus(InvoiceStatus.CANCELLED); invoiceRepository.save(pendingInvoice);
            return toPaymentResponse(paymentRepository.save(payment));
        }

		if (payment.getMethod() !=
				PaymentMethod.SIMULATED_ONLINE ||
				payment.getStatus() != PaymentStatus.PAID) {

			throw new ResponseStatusException(
					HttpStatus.BAD_REQUEST,
					"Only successful online payments can be refunded"
			);
		}

		Invoice invoice = invoiceRepository.findById(
				payment.getInvoiceId()
		).orElseThrow(() ->
				new ResponseStatusException(
						HttpStatus.NOT_FOUND,
						"Related invoice not found"
				)
		);

		payment.setStatus(PaymentStatus.REFUNDED);
		payment.setRefundedAt(LocalDateTime.now());

		invoice.setStatus(InvoiceStatus.REFUNDED);

		invoiceRepository.save(invoice);

		return toPaymentResponse(
				paymentRepository.save(payment)
		);
	}

	// Get Patient Invoices
	public List<InvoiceResponse> getInvoicesByPatient(
			Long patientId) {

		return invoiceRepository.findByPatientId(patientId)
				.stream()
				.map(this::toInvoiceResponse)
				.toList();
	}

	// Get Invoice By ID
	public InvoiceResponse getInvoiceById(
			Long invoiceId,
			Long currentUserId,
			boolean isAdmin) {

		Invoice invoice = invoiceRepository.findById(invoiceId)
				.orElseThrow(() ->
						new ResponseStatusException(
								HttpStatus.NOT_FOUND,
								"Invoice not found"
						)
				);

		if (!isAdmin &&
				!invoice.getPatientId().equals(currentUserId)) {

			throw new ResponseStatusException(
					HttpStatus.FORBIDDEN,
					"You do not have permission to view this invoice"
			);
		}

		return toInvoiceResponse(invoice);
	}

	// Get Patient Payments
	public List<PaymentResponse> getPaymentsByPatient(
			Long patientId) {

		return paymentRepository.findByPatientId(patientId)
				.stream()
				.map(this::toPaymentResponse)
				.toList();
	}

	// Get Payment By ID
	public PaymentResponse getPaymentById(
			Long paymentId,
			Long currentUserId,
			boolean isAdmin) {

		Payment payment = paymentRepository.findById(paymentId)
				.orElseThrow(() ->
						new ResponseStatusException(
								HttpStatus.NOT_FOUND,
								"Payment not found"
						)
				);

		Invoice invoice = invoiceRepository.findById(
				payment.getInvoiceId()
		).orElseThrow(() ->
				new ResponseStatusException(
						HttpStatus.NOT_FOUND,
						"Related invoice not found"
				)
		);

		if (!isAdmin &&
				!invoice.getPatientId().equals(currentUserId)) {

			throw new ResponseStatusException(
					HttpStatus.FORBIDDEN,
					"You do not have permission to view this payment"
			);
		}

		return toPaymentResponse(payment);
	}

	// Admin billing view is a payment ledger because cash recording operates on payment IDs.
	public List<PaymentResponse> getAllPayments() {
		return paymentRepository.findAll().stream().map(this::toPaymentResponse).toList();
	}

	public List<InvoiceResponse> getAllBillingInvoices() {
		return invoiceRepository.findAll().stream().map(this::toInvoiceResponse).toList();
	}

	// Invoice Mapper
	private InvoiceResponse toInvoiceResponse(Invoice inv) {

		InvoiceResponse dto = new InvoiceResponse();

		dto.setInvoiceId(inv.getInvoiceId());
		dto.setAppointmentId(inv.getAppointmentId());
		dto.setPatientId(inv.getPatientId());
		dto.setDoctorId(inv.getDoctorId());
		dto.setAmount(inv.getAmount());
		dto.setStatus(inv.getStatus());
		dto.setCreatedAt(inv.getCreatedAt());

		return dto;
	}

	// Payment Mapper
	private PaymentResponse toPaymentResponse(Payment p) {

		PaymentResponse dto = new PaymentResponse();

		dto.setPaymentId(p.getPaymentId());
		dto.setAppointmentId(p.getAppointmentId());
		dto.setInvoiceId(p.getInvoiceId());
		dto.setAmount(p.getAmount());
		dto.setPaymentMethod(p.getMethod());
		dto.setStatus(p.getStatus());
		dto.setTransactionReference(p.getTransactionReference());
		dto.setRecordedByAdminId(p.getRecordedByAdminId());
		dto.setPaidAt(p.getPaidAt());
		dto.setRefundedAt(p.getRefundedAt());
		dto.setCreatedAt(p.getCreatedAt());

		return dto;
	}
}
