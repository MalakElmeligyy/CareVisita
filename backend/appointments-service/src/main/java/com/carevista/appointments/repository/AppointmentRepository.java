package com.carevista.appointments.repository;

import com.carevista.appointments.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientIdOrderByStartTimeDesc(Long patientId);
    List<Appointment> findByDoctorIdOrderByStartTimeDesc(Long doctorId);
    List<Appointment> findAllByOrderByStartTimeDesc();
    Optional<Appointment> findByAppointmentIdAndPatientId(Long id, Long patientId);
    Optional<Appointment> findByAppointmentIdAndDoctorId(Long id, Long doctorId);

    @Query("select count(a) > 0 from Appointment a where a.status = com.carevista.appointments.model.AppointmentStatus.CONFIRMED " +
            "and a.doctorId=:doctorId and a.startTime < :end and a.endTime > :start")
    boolean doctorHasConflict(@Param("doctorId") Long doctorId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("select count(a) > 0 from Appointment a where a.status = com.carevista.appointments.model.AppointmentStatus.CONFIRMED " +
            "and a.patientId=:patientId and a.startTime < :end and a.endTime > :start")
    boolean patientHasConflict(@Param("patientId") Long patientId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("select count(a) > 0 from Appointment a where a.status = com.carevista.appointments.model.AppointmentStatus.CONFIRMED " +
            "and a.doctorId=:doctorId and a.appointmentId <> :excludeId and a.startTime < :end and a.endTime > :start")
    boolean doctorHasConflictExcluding(@Param("doctorId") Long doctorId, @Param("excludeId") Long excludeId,
                                       @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("select count(a) > 0 from Appointment a where a.status = com.carevista.appointments.model.AppointmentStatus.CONFIRMED " +
            "and a.patientId=:patientId and a.appointmentId <> :excludeId and a.startTime < :end and a.endTime > :start")
    boolean patientHasConflictExcluding(@Param("patientId") Long patientId, @Param("excludeId") Long excludeId,
                                        @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("select a from Appointment a where a.doctorId=:doctorId and a.status in :statuses " +
            "and a.startTime < :dayEnd and a.endTime > :dayStart order by a.startTime")
    List<Appointment> findForDoctorAndDay(@Param("doctorId") Long doctorId,
                                          @Param("statuses") List<AppointmentStatus> statuses,
                                          @Param("dayStart") LocalDateTime dayStart, @Param("dayEnd") LocalDateTime dayEnd);
}
