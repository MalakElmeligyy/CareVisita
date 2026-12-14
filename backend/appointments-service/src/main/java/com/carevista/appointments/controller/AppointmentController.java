package com.carevista.appointments.controller;
import com.carevista.appointments.dto.*;
import com.carevista.appointments.security.CurrentUser;
import com.carevista.appointments.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    private final AppointmentService service;
    public AppointmentController(AppointmentService service){this.service=service;}
    @GetMapping("/available-slots")
    public List<SlotResponse> slots(@RequestParam Long doctorId,
                                    @RequestParam @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date,
                                    @AuthenticationPrincipal CurrentUser user){return service.availableSlots(doctorId,date,user);}
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public AppointmentResponse book(@AuthenticationPrincipal CurrentUser user,@Valid @RequestBody BookingRequest request){return service.book(user,request);}
    @GetMapping("/me")
    public List<AppointmentResponse> mine(@AuthenticationPrincipal CurrentUser user){return service.myAppointments(user);}
    @GetMapping("/doctor/me")
    public List<AppointmentResponse> doctorMine(@AuthenticationPrincipal CurrentUser user){return service.doctorAppointments(user);}
    @GetMapping("/{id}")
    public AppointmentResponse details(@AuthenticationPrincipal CurrentUser user,@PathVariable Long id){return service.details(user,id);}
    @PatchMapping("/{id}/cancel")
    public AppointmentResponse cancel(@AuthenticationPrincipal CurrentUser user,@PathVariable Long id){return service.cancel(user,id);}
    @PatchMapping("/{id}/reschedule")
    public AppointmentResponse reschedule(@AuthenticationPrincipal CurrentUser user,@PathVariable Long id,@Valid @RequestBody RescheduleRequest request){return service.reschedule(user,id,request);}
    @PatchMapping("/{id}/complete")
    public AppointmentResponse complete(@AuthenticationPrincipal CurrentUser user,@PathVariable Long id){return service.complete(user,id);}
    @GetMapping
    public List<AppointmentResponse> all(@AuthenticationPrincipal CurrentUser user){return service.all(user);}
    @GetMapping("/doctor/me/confirmed")
    public List<AppointmentResponse> doctorConfirmed(@AuthenticationPrincipal CurrentUser user){return service.doctorAppointments(user).stream().filter(a -> a.status()==com.carevista.appointments.model.AppointmentStatus.CONFIRMED).toList();}
    @GetMapping("/{id}/review-eligibility")
    public boolean reviewEligibility(
            @AuthenticationPrincipal CurrentUser user,
            @PathVariable Long id,
            @RequestParam Long patientId,
            @RequestParam Long doctorId
    ) {
        return service.reviewEligibilityForDoctor(user, id, patientId, doctorId);
    }}
