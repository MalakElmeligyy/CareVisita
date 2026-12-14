package com.carevista.appointments.service;

import com.carevista.appointments.client.*;
import com.carevista.appointments.dto.*;
import com.carevista.appointments.exception.BusinessException;
import com.carevista.appointments.model.*;
import com.carevista.appointments.repository.AppointmentRepository;
import com.carevista.appointments.security.CurrentUser;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Service
public class AppointmentService {

    private static final int DURATION_MINUTES = 60;

    private final AppointmentRepository repo;
    private final UsersClient users;
    private final DoctorsClient doctors;
    private final BillingClient billing;

    public AppointmentService(
            AppointmentRepository repo,
            UsersClient users,
            DoctorsClient doctors,
            BillingClient billing) {
        this.repo = repo;
        this.users = users;
        this.doctors = doctors;
        this.billing = billing;
    }
    private AppointmentResponse response(Appointment a){return new AppointmentResponse(a.getAppointmentId(),a.getPatientId(),a.getDoctorId(),a.getStartTime(),a.getEndTime(),a.getDuration(),a.getStatus(),a.getPaymentMethod(),a.getPaymentStatus(),a.getConsultationFee(),a.getCreatedAt());}
    private void ensurePatient(CurrentUser u){if(!"PATIENT".equals(u.role())) throw new BusinessException(HttpStatus.FORBIDDEN,"Only patients can perform this operation");}
    private void ensureDoctor(CurrentUser u){if(!"DOCTOR".equals(u.role())) throw new BusinessException(HttpStatus.FORBIDDEN,"Only doctors can perform this operation");}
    private void ensureAdmin(CurrentUser u){if(!"ADMIN".equals(u.role())) throw new BusinessException(HttpStatus.FORBIDDEN,"Only Admin can perform this operation");}
    private Appointment ownedByPatient(Long id,Long patientId){return repo.findByAppointmentIdAndPatientId(id,patientId).orElseThrow(()->new BusinessException(HttpStatus.NOT_FOUND,"Appointment not found"));}
    private Appointment get(Long id){return repo.findById(id).orElseThrow(()->new BusinessException(HttpStatus.NOT_FOUND,"Appointment not found"));}
    private LocalDateTime end(LocalDateTime start){return start.plusMinutes(DURATION_MINUTES);}
    private void validateSlot(Long doctorId,Long patientId,LocalDateTime start,Long excludeId){
        if(start==null || !start.isAfter(LocalDateTime.now())) throw new BusinessException(HttpStatus.BAD_REQUEST,"Appointments cannot be booked in the past");
        LocalDateTime finish=end(start);
        if(!isWithinWorkingHours(doctorId,start,finish)) throw new BusinessException(HttpStatus.CONFLICT,"Appointment is outside the doctor's working hours");
        if(isVacation(doctorId,start.toLocalDate())) throw new BusinessException(HttpStatus.CONFLICT,"Doctor is unavailable during this vacation");
        boolean doctorConflict=excludeId==null?repo.doctorHasConflict(doctorId,start,finish):repo.doctorHasConflictExcluding(doctorId,excludeId,start,finish);
        boolean patientConflict=excludeId==null?repo.patientHasConflict(patientId,start,finish):repo.patientHasConflictExcluding(patientId,excludeId,start,finish);
        if(doctorConflict) throw new BusinessException(HttpStatus.CONFLICT,"Appointment overlaps with an existing doctor appointment");
        if(patientConflict) throw new BusinessException(HttpStatus.CONFLICT,"Patient already has an overlapping appointment");
    }
    private boolean isWithinWorkingHours(Long doctorId,LocalDateTime start,LocalDateTime finish){
        List<WorkingHoursDto> hours=doctors.getWorkingHours(doctorId);
        return hours.stream().anyMatch(h->h.dayOfWeek()==start.getDayOfWeek() &&
                !start.toLocalTime().isBefore(h.startTime()) && !finish.toLocalTime().isAfter(h.endTime()));
    }
    private boolean isVacation(Long doctorId,LocalDate date){
        return doctors.getVacations(doctorId).stream().anyMatch(v->!date.isBefore(v.startDate()) && !date.isAfter(v.endDate()));
    }
    public List<SlotResponse> availableSlots(Long doctorId,LocalDate date,CurrentUser currentUser){
        DoctorProfileDto d=doctors.getDoctor(doctorId);
        if(d==null || !Boolean.TRUE.equals(d.active())) throw new BusinessException(HttpStatus.NOT_FOUND,"Active doctor not found");
        UserDto doctorAccount=users.getUser(d.userId());
        if(doctorAccount==null||!Boolean.TRUE.equals(doctorAccount.active())||!"DOCTOR".equals(doctorAccount.role())) throw new BusinessException(HttpStatus.NOT_FOUND,"Active doctor not found");
        if(date.isBefore(LocalDate.now())) throw new BusinessException(HttpStatus.BAD_REQUEST,"Date cannot be in the past");
        if(isVacation(doctorId,date)) return List.of();
        List<SlotResponse> slots=new ArrayList<>();
        for(WorkingHoursDto h:doctors.getWorkingHours(doctorId)){
            if(h.dayOfWeek()!=date.getDayOfWeek()) continue;
            LocalDateTime t=LocalDateTime.of(date,h.startTime()), close=LocalDateTime.of(date,h.endTime());
            while(!t.plusMinutes(DURATION_MINUTES).isAfter(close)){
                LocalDateTime e=end(t);
                boolean patientConflict=currentUser!=null&&"PATIENT".equals(currentUser.role())&&repo.patientHasConflict(currentUser.userId(),t,e);
                boolean available=t.isAfter(LocalDateTime.now()) && !repo.doctorHasConflict(doctorId,t,e) && !patientConflict;
                slots.add(new SlotResponse(t,e,available)); t=t.plusMinutes(DURATION_MINUTES);
            }
        }
        return slots;
    }

    @Transactional
    public AppointmentResponse book(CurrentUser user, BookingRequest req) {

        // 1. Only patients can book appointments.
        ensurePatient(user);

        // 2. Verify that the patient exists and is active.
        UserDto patient = users.getUser(user.userId());

        if (patient == null ||
                !Boolean.TRUE.equals(patient.active()) ||
                !"PATIENT".equals(patient.role())) {
            throw new BusinessException(
                    HttpStatus.FORBIDDEN,
                    "A valid active patient account is required"
            );
        }

        // 3. Verify that the doctor exists and is active.
        DoctorProfileDto doctor = doctors.getDoctor(req.doctorId());

        if (doctor == null || !Boolean.TRUE.equals(doctor.active())) {
            throw new BusinessException(HttpStatus.NOT_FOUND,"Active doctor not found");
        }
        UserDto doctorAccount=users.getUser(doctor.userId());
        if(doctorAccount==null||!Boolean.TRUE.equals(doctorAccount.active())||!"DOCTOR".equals(doctorAccount.role()))
            throw new BusinessException(HttpStatus.NOT_FOUND,"The selected doctor is not currently available");

        // 4. Validate the requested appointment slot.
        validateSlot(
                req.doctorId(),
                user.userId(),
                req.startTime(),
                null
        );

        // 5. Create the appointment.
        Appointment a = new Appointment();

        a.setPatientId(user.userId());
        a.setDoctorId(req.doctorId());
        a.setStartTime(req.startTime());
        a.setEndTime(end(req.startTime()));
        a.setDuration(DURATION_MINUTES);

        a.setPaymentMethod(req.paymentMethod());
        a.setConsultationFee(doctor.consultationFee());

        // Initially, the appointment is not confirmed.
        a.setStatus(AppointmentStatus.PENDING);

        // 6. Save the appointment first to generate its ID.
        a = repo.saveAndFlush(a);

        // 7. Ask Billing Service to create the invoice and process payment.
        PaymentResponse p = billing.initiate(
                new PaymentRequest(
                        a.getAppointmentId(),
                        req.paymentMethod(),
                        user.userId(),
                        req.doctorId(),
                        doctor.consultationFee(),
                        req.simulateFailure()
                )
        );

        if (p == null || p.paymentId() == null || p.status() == null) {
            throw new BusinessException(
                    HttpStatus.BAD_GATEWAY,
                    "Billing did not return a valid payment result"
            );
        }

        // 8. Save the Billing information.
        a.setBillingPaymentId(p.paymentId());
        a.setPaymentStatus(p.status());

        // 9. Handle online payment.
        if (req.paymentMethod() == PaymentMethod.SIMULATED_ONLINE) {

            if (!"PAID".equals(p.status())) {
                // Do not confirm an appointment if online payment failed.
                a.setStatus(AppointmentStatus.CANCELLED);
                repo.save(a);

                return response(a);
            }
        }

        // 10. Handle successful online payment or cash payment.
        // Online: PAID
        // Cash: PENDING
        a.setStatus(AppointmentStatus.CONFIRMED);

        return response(repo.save(a));
    }

    public List<AppointmentResponse> myAppointments(CurrentUser user){
        ensurePatient(user);return repo.findByPatientIdOrderByStartTimeDesc(user.userId()).stream().map(this::response).toList();
    }
    public List<AppointmentResponse> doctorAppointments(CurrentUser user){
        ensureDoctor(user); Long doctorId=resolveDoctorId(user);
        return repo.findByDoctorIdOrderByStartTimeDesc(doctorId).stream().map(this::response).toList();
    }
    private Long resolveDoctorId(CurrentUser user){
        if(user.doctorId()!=null)return user.doctorId();
        DoctorProfileDto d=doctors.getDoctorByUserId(user.userId());
        if(d==null)throw new BusinessException(HttpStatus.NOT_FOUND,"Doctor profile not found");
        return d.doctorId();
    }
    public AppointmentResponse details(CurrentUser user,Long id){
        Appointment a=get(id);
        if("ADMIN".equals(user.role()))return response(a);
        if("PATIENT".equals(user.role()) && a.getPatientId().equals(user.userId()))return response(a);
        if("DOCTOR".equals(user.role()) && a.getDoctorId().equals(resolveDoctorId(user)))return response(a);
        throw new BusinessException(HttpStatus.FORBIDDEN,"You do not have permission to view this appointment");
    }

    @Transactional
    public AppointmentResponse cancel(CurrentUser user, Long id) {

        // 1. Only patients can cancel appointments.
        ensurePatient(user);

        // 2. Make sure the appointment belongs to this patient.
        Appointment a = ownedByPatient(id, user.userId());

        // 3. Only confirmed appointments can be cancelled.
        if (a.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "Only confirmed appointments can be cancelled"
            );
        }

        // 4. Cancellation requires at least six hours' notice.
        if (a.getStartTime().isBefore(LocalDateTime.now().plusHours(6))) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "Cancellation requires at least six hours' notice"
            );
        }

        // 5. Notify Billing when an online payment exists.
        if (a.getPaymentMethod() == PaymentMethod.SIMULATED_ONLINE
                && a.getBillingPaymentId() != null) {

            if ("PAID".equals(a.getPaymentStatus())) {

                // Successful online payment: request a refund.
                billing.refund(a.getBillingPaymentId());
                a.setPaymentStatus("REFUNDED");

            } else if ("PENDING".equals(a.getPaymentStatus())) {

                // Pending online payment: Billing must mark it CANCELLED.
                billing.refund(a.getBillingPaymentId());
                a.setPaymentStatus("CANCELLED");
            }
        }

        // 6. Cancel the appointment.
        a.setStatus(AppointmentStatus.CANCELLED);

        return response(repo.save(a));
    }

    @Transactional
    public AppointmentResponse reschedule(CurrentUser user,Long id,RescheduleRequest req){
        ensurePatient(user); Appointment a=ownedByPatient(id,user.userId());
        if(a.getStatus()!=AppointmentStatus.CONFIRMED)throw new BusinessException(HttpStatus.CONFLICT,"Only confirmed appointments can be rescheduled");
        if(a.getStartTime().isBefore(LocalDateTime.now().plusHours(6)))throw new BusinessException(HttpStatus.CONFLICT,"Rescheduling requires at least six hours' notice");
        validateSlot(a.getDoctorId(),a.getPatientId(),req.newStartTime(),a.getAppointmentId());
        a.setStartTime(req.newStartTime());a.setEndTime(end(req.newStartTime()));
        return response(repo.save(a));
    }
    @Transactional
    public AppointmentResponse complete(CurrentUser user,Long id){
        ensureDoctor(user); Appointment a=get(id);
        if(!a.getDoctorId().equals(resolveDoctorId(user)))throw new BusinessException(HttpStatus.FORBIDDEN,"Only the assigned doctor can complete this appointment");
        if(a.getStatus()!=AppointmentStatus.CONFIRMED)throw new BusinessException(HttpStatus.CONFLICT,"Only confirmed appointments can be completed");
        if(a.getEndTime().isAfter(LocalDateTime.now()))throw new BusinessException(HttpStatus.CONFLICT,"Appointment cannot be completed before its scheduled end time");
        a.setStatus(AppointmentStatus.COMPLETED);return response(repo.save(a));
    }
    public List<AppointmentResponse> all(CurrentUser user){ensureAdmin(user);return repo.findAllByOrderByStartTimeDesc().stream().map(this::response).toList();}
    public boolean reviewEligibility(Long appointmentId,Long patientId,Long doctorId){
        Appointment a=get(appointmentId);return a.getPatientId().equals(patientId)&&a.getDoctorId().equals(doctorId)&&a.getStatus()==AppointmentStatus.COMPLETED;
    }
    public boolean reviewEligibilityForDoctor(CurrentUser user,Long appointmentId,Long patientId,Long doctorId) {
        if ("PATIENT".equals(user.role())) { if (!user.userId().equals(patientId)) throw new BusinessException(HttpStatus.FORBIDDEN,"You can only verify your own appointment"); return reviewEligibility(appointmentId,patientId,doctorId); }
        ensureDoctor(user);
        return reviewEligibility(appointmentId,patientId,doctorId);
    }
}
