package com.eevent.event.client;

import com.eevent.event.dto.UserResponse;
import org.springframework.stereotype.Component;

@Component
public class UserClient {

    private final org.springframework.web.client.RestTemplate restTemplate;

    public UserClient(org.springframework.web.client.RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public UserResponse getUserById(Long id) {
        try {
            org.springframework.web.context.request.ServletRequestAttributes attributes = (org.springframework.web.context.request.ServletRequestAttributes) org.springframework.web.context.request.RequestContextHolder
                    .getRequestAttributes();
            if (attributes != null) {
                String token = attributes.getRequest().getHeader("Authorization");
                if (token != null) {
                    org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
                    headers.set("Authorization", token);
                    org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(
                            headers);
                    return restTemplate.exchange("http://user-service/api/users/" + id,
                            org.springframework.http.HttpMethod.GET, entity, UserResponse.class).getBody();
                }
            }
        } catch (Exception e) {
            // Fallback to no-auth call or return null
            System.err.println("Failed to propagate token: " + e.getMessage());
        }
        return restTemplate.getForObject("http://user-service/api/users/" + id, UserResponse.class);
    }
}
