package com.carevista.appointments.client;
import com.carevista.appointments.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import java.util.List;
@Component
public class DoctorsClient {
    private final RestClient client;
    private final String lookupPath;
    public DoctorsClient(@Value("${app.services.doctors-url}") String url,
                         @Value("${app.services.doctor-lookup-path}") String lookupPath) {
        client=RestClient.builder().baseUrl(url).build(); this.lookupPath=lookupPath;
    }
    public DoctorProfileDto getDoctor(Long id) {
        return client.get().uri("/api/doctors/{id}",id).retrieve().body(DoctorProfileDto.class);
    }
    public DoctorProfileDto getDoctorByUserId(Long userId) {
        return client.get().uri(lookupPath,userId).retrieve().body(DoctorProfileDto.class);
    }
    @SuppressWarnings("unchecked")
    public List<WorkingHoursDto> getWorkingHours(Long doctorId) {
        WorkingHoursEnvelope e=client.get().uri("/api/doctors/{id}/working-hours",doctorId).retrieve().body(WorkingHoursEnvelope.class);
        return e == null || e.workingHours()==null ? List.of() : e.workingHours();
    }
    public List<VacationDto> getVacations(Long doctorId) {
        VacationDto[] a=client.get().uri("/api/doctors/{id}/vacations",doctorId).retrieve().body(VacationDto[].class);
        return a==null?List.of():List.of(a);
    }
    public record WorkingHoursEnvelope(List<WorkingHoursDto> workingHours) {}
}
