package com.eevent.event.service;

import com.eevent.event.client.NotificationClient;
import com.eevent.event.client.UserClient;
import com.eevent.event.dto.RegistrationDTO;
import com.eevent.event.dto.UserResponse;
import com.eevent.event.model.Event;
import com.eevent.event.model.Registration;
import com.eevent.event.model.RegistrationStatus;
import com.eevent.event.repository.EventRepository;
import com.eevent.event.repository.RegistrationRepository;
import com.eevent.event.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
// El organizer bas y2dar yghayar status.
@Service
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private final UserClient userClient;
    private final NotificationClient notificationClient;

    public RegistrationService(RegistrationRepository registrationRepository,
            EventRepository eventRepository,
            UserClient userClient,
            NotificationClient notificationClient) {
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
        this.userClient = userClient;
        this.notificationClient = notificationClient;
    }

    public List<RegistrationDTO> getEventRegistrations(Long eventId) {
        UserPrincipal currentUser = requireUser();
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        if (!event.getOrganizerId().equals(currentUser.getUserId())) {
            throw new SecurityException("Not allowed to view participants");
        }

        List<Registration> registrations = registrationRepository.findByEventId(eventId);
        return registrations.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public RegistrationDTO updateStatus(Long registrationId, RegistrationStatus status) {
        UserPrincipal currentUser = requireUser();
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new IllegalArgumentException("Registration not found"));

        Event event = eventRepository.findById(registration.getEventId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        if (!event.getOrganizerId().equals(currentUser.getUserId())) {
            throw new SecurityException("Not allowed to update registration");
        }

        registration.setStatus(status);
        Registration saved = registrationRepository.save(registration);

        // Notify user
        String message = status == RegistrationStatus.APPROVED
                ? "Your registration for " + event.getTitle() + " has been approved."
                : "Your registration for " + event.getTitle() + " has been rejected.";

        notificationClient.sendNotification(registration.getUserId(), "Registration Update", message);

        return toDTO(saved);
    }

    private RegistrationDTO toDTO(Registration registration) {
        RegistrationDTO dto = new RegistrationDTO();
        dto.setId(registration.getId());
        dto.setEventId(registration.getEventId());
        dto.setUserId(registration.getUserId());
        dto.setRegisteredAt(registration.getRegisteredAt());
        dto.setStatus(registration.getStatus());

        try {
            UserResponse user = userClient.getUserById(registration.getUserId());
            dto.setUser(user);
        } catch (Exception e) {
            // Log error but don't fail, simplistic fallback or just null
        }
        return dto;
    }

    private UserPrincipal requireUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new SecurityException("Authentication required");
        }
        return principal;
    }
}
