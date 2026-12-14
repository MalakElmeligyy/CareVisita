package com.carevista.doctors.controller; import com.carevista.doctors.dto.*; import com.carevista.doctors.security.UserPrincipal; import com.carevista.doctors.service.DoctorService; import jakarta.validation.Valid; import org.springframework.http.HttpStatus; import org.springframework.security.core.annotation.AuthenticationPrincipal; import org.springframework.web.bind.annotation.*; import jakarta.servlet.http.HttpServletRequest; import java.util.*;
@RestController @RequestMapping("/api") public class DoctorController {private final DoctorService s;public DoctorController(DoctorService s){this.s=s;}
@GetMapping("/doctors") public List<Map<String,Object>> list(@RequestParam(required=false) String search,@RequestParam(required=false) String name,@RequestParam(required=false) String specialization,@RequestParam(defaultValue="false") boolean includeInactive,@AuthenticationPrincipal UserPrincipal principal){boolean include=includeInactive&&principal!=null&&"ADMIN".equals(principal.role());return s.list(search!=null?search:name,specialization,include);}
@GetMapping("/doctors/{id}") public Map<String,Object> get(@PathVariable Long id){return s.get(id);}
@GetMapping("/doctors/by-user/{userId}") public Map<String,Object> byUser(@PathVariable Long userId){return s.byUser(userId);}
@PostMapping("/doctors") @ResponseStatus(HttpStatus.CREATED) public Map<String,Object> create(@Valid @RequestBody DoctorCreateRequest x){return s.create(x);}
@PutMapping("/doctors/{id}") public Map<String,Object> update(@PathVariable Long id,@Valid @RequestBody DoctorUpdateRequest x){return s.update(id,x);}
@GetMapping("/doctors/{id}/working-hours") public Map<String,Object> hours(@PathVariable Long id){return s.workingHours(id);}
@PutMapping("/doctors/me/working-hours") public Map<String,Object> saveHours(@AuthenticationPrincipal UserPrincipal p,HttpServletRequest req,@Valid @RequestBody WorkingHoursRequest x){return s.saveHours(p.userId(),req.getHeader("Authorization"),x);}
@GetMapping("/doctors/{id}/vacations") public List<Map<String,Object>> vacations(@PathVariable Long id){return s.vacations(id);}
@PostMapping("/doctors/me/vacations") @ResponseStatus(HttpStatus.CREATED) public Map<String,Object> addVacation(@AuthenticationPrincipal UserPrincipal p,HttpServletRequest req,@Valid @RequestBody VacationRequest x){return s.addVacation(p.userId(),req.getHeader("Authorization"),x);}
@DeleteMapping("/vacations/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteVacation(@AuthenticationPrincipal UserPrincipal p,@PathVariable Long id){s.deleteVacation(p.userId(),id);}
@GetMapping("/doctors/{id}/reviews") public List<Map<String,Object>> doctorReviews(@PathVariable Long id){return s.doctorReviews(id);}
@GetMapping("/reviews/me") public List<Map<String,Object>> myReviews(@AuthenticationPrincipal UserPrincipal p){return s.myReviews(p.userId());}
}
