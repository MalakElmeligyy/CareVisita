
package com.carevista.users.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRequest {

    @Size(min = 3, max = 50,
            message = "Full name must be between 3 and 50 characters")
    @Pattern(regexp = "^[\\p{L} ]+$",
            message = "Full name must contain only letters and spaces")
    private String fullName;

    @Email(message = "Please provide a valid email")
    private String email;

    @Pattern(regexp = "^01[0125]\\d{8}$",
            message = "Phone number must be a valid Egyptian mobile number")
    private String phone;
}
