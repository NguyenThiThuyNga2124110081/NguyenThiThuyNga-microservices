package com.example.appointmentservice.controller;

import com.example.appointmentservice.dto.AppointmentNoteRequest;
import com.example.appointmentservice.dto.AppointmentNoteResponse;
import com.example.appointmentservice.service.AppointmentNoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointment-notes")
public class AppointmentNoteController {

    private final AppointmentNoteService noteService;

    public AppointmentNoteController(AppointmentNoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping
    public ResponseEntity<List<AppointmentNoteResponse>> getAll() {
        return ResponseEntity.ok(noteService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentNoteResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getById(id));
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<List<AppointmentNoteResponse>> getByAppointmentId(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(noteService.getByAppointmentId(appointmentId));
    }

    @PostMapping
    public ResponseEntity<AppointmentNoteResponse> create(@Valid @RequestBody AppointmentNoteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(noteService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AppointmentNoteResponse> update(@PathVariable Long id, @Valid @RequestBody AppointmentNoteRequest request) {
        return ResponseEntity.ok(noteService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        noteService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
