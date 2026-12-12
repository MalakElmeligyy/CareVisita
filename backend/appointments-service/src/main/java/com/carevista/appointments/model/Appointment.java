package com.carevista.appointments.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments", indexes = {
        @Index(name = "idx_appointment_doctor_start", columnList = "doctor_id,start_time"),
        @Index(name = "idx_appointment_patient_start", columnList = "patient_id,start_time")
})
public class Appointment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long appointmentId;
    @Column(name="patient_id", nullable=false) private Long patientId;
    @Column(name="doctor_id", nullable=false) private Long doctorId;
    @Column(name="start_time", nullable=false) private LocalDateTime startTime;
    @Column(name="end_time", nullable=false) private LocalDateTime endTime;
    @Column(nullable=false) private Integer duration = 60;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private AppointmentStatus status;
    @Enumerated(EnumType.STRING) @Column(name="payment_method", nullable=false) private PaymentMethod paymentMethod;
    @Column(name="billing_payment_id") private Long billingPaymentId;
    @Column(name="payment_status") private String paymentStatus;
    @Column(name="consultation_fee") private java.math.BigDecimal consultationFee;
    @Column(name="created_at", nullable=false) private LocalDateTime createdAt;

    @PrePersist void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); if (duration == null) duration = 60; }

    public Long getAppointmentId(){return appointmentId;}
    public Long getPatientId(){return patientId;} public void setPatientId(Long v){patientId=v;}
    public Long getDoctorId(){return doctorId;} public void setDoctorId(Long v){doctorId=v;}
    public LocalDateTime getStartTime(){return startTime;} public void setStartTime(LocalDateTime v){startTime=v;}
    public LocalDateTime getEndTime(){return endTime;} public void setEndTime(LocalDateTime v){endTime=v;}
    public Integer getDuration(){return duration;} public void setDuration(Integer v){duration=v;}
    public AppointmentStatus getStatus(){return status;} public void setStatus(AppointmentStatus v){status=v;}
    public PaymentMethod getPaymentMethod(){return paymentMethod;} public void setPaymentMethod(PaymentMethod v){paymentMethod=v;}
    public Long getBillingPaymentId(){return billingPaymentId;} public void setBillingPaymentId(Long v){billingPaymentId=v;}
    public String getPaymentStatus(){return paymentStatus;} public void setPaymentStatus(String v){paymentStatus=v;}
    public java.math.BigDecimal getConsultationFee(){return consultationFee;} public void setConsultationFee(java.math.BigDecimal v){consultationFee=v;}
    public LocalDateTime getCreatedAt(){return createdAt;}
}
