package com.carevista.users.dto;

import com.carevista.users.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginUserResponse {

    private Long userId;
    private String fullName;
    private String email;
    private Role role;
}