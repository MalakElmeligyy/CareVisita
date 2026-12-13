package com.carevista.appointments.client;
import com.carevista.appointments.dto.UserDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
@Component
public class UsersClient {
    private final RestClient client;
    public UsersClient(@Value("${app.services.users-url}") String url) { client=RestClient.builder().baseUrl(url).build(); }
    public UserDto getUser(Long id) {
        return client.get().uri("/api/users/{id}",id).retrieve().body(UserDto.class);
    }
}
