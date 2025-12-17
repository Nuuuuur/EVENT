package com.eevent.event.controller;

import com.eevent.event.dto.RegistrationDTO;
import com.eevent.event.model.RegistrationStatus;
import com.eevent.event.service.RegistrationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {

    private final RegistrationService registrationService;

    public RegistrationController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<List<RegistrationDTO>> getEventRegistrations(@PathVariable Long eventId) {
        return ResponseEntity.ok(registrationService.getEventRegistrations(eventId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<RegistrationDTO> updateStatus(@PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        String statusStr = payload.get("status");
        RegistrationStatus status = RegistrationStatus.valueOf(statusStr);
        return ResponseEntity.ok(registrationService.updateStatus(id, status));
    }
}
