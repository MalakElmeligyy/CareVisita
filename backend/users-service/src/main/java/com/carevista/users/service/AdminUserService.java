
package com.carevista.users.service;

import com.carevista.users.dto.*;
import com.carevista.users.entity.User;
import com.carevista.users.enums.Role;
import com.carevista.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<AdminUserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public AdminUserResponse getUserById(Long id) {

        User user = findUser(id);

        return mapToResponse(user);
    }

    public AdminUserResponse updateUser(
            Long id,
            UpdateUserRequest request) {

        User user = findUser(id);
        checkPatientOrDoctor(user);

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }

        if (request.getEmail() != null) {

            String newEmail = request.getEmail()
                    .trim()
                    .toLowerCase(Locale.ROOT);

            if (newEmail.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Email cannot be blank"
                );
            }

            if (!user.getEmail().equalsIgnoreCase(newEmail)
                    && userRepository.existsByEmail(newEmail)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Email is already registered"
                );
            }

            user.setEmail(newEmail);
        }

        if (request.getPhone() != null) {

            if (user.getRole() == Role.DOCTOR) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Doctors do not have a separate contact phone number"
                );
            }

            user.setPhone(request.getPhone());
        }

        return mapToResponse(userRepository.save(user));
    }

    public AdminUserResponse updateUserStatus(
            Long id,
            UpdateUserStatusRequest request) {

        User user = findUser(id);
        checkPatientOrDoctor(user);

        user.setActive(request.getActive());

        return mapToResponse(userRepository.save(user));
    }

    public AdminUserResponse createDoctor(
            CreateDoctorRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        User doctor = new User();

        doctor.setFullName(request.getFullName());
        doctor.setEmail(email);
        doctor.setPassword(
                passwordEncoder.encode(request.getPassword())
        );
        doctor.setRole(Role.DOCTOR);
        doctor.setActive(true);

        return mapToResponse(userRepository.save(doctor));
    }

    public void resetPassword(
            Long id,
            ResetPasswordRequest request) {

        User user = findUser(id);
        checkPatientOrDoctor(user);

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);
    }

    private User findUser(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private void checkPatientOrDoctor(User user) {

        if (user.getRole() != Role.PATIENT
                && user.getRole() != Role.DOCTOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This operation is allowed only for patients and doctors"
            );
        }
    }

    private AdminUserResponse mapToResponse(User user) {

        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getDateOfBirth(),
                user.getGender(),
                user.getRole(),
                user.getActive()
        );
    }
}
