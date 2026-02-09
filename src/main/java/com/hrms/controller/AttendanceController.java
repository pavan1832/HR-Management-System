package com.hrms.controller;

import com.hrms.model.Attendance;
import com.hrms.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @GetMapping
    public List<Attendance> getAll(@RequestParam(required = false) Long employeeId) {
        if (employeeId != null) {
            return attendanceRepository.findByEmployeeId(employeeId);
        }
        return attendanceRepository.findAll();
    }

    @PostMapping("/check-in")
    public ResponseEntity<?> checkIn(@RequestBody Map<String, Long> body) {
        Long employeeId = body.get("employeeId");
        LocalDate today = LocalDate.now();
        
        Optional<Attendance> existing = attendanceRepository.findByEmployeeIdAndDate(employeeId, today);
        if (existing.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Already checked in today"));
        }

        Attendance attendance = new Attendance();
        attendance.setEmployeeId(employeeId);
        attendance.setDate(today);
        attendance.setCheckIn(LocalDateTime.now());
        attendance.setStatus("PRESENT");
        
        return ResponseEntity.status(201).body(attendanceRepository.save(attendance));
    }

    @PostMapping("/check-out")
    public ResponseEntity<?> checkOut(@RequestBody Map<String, Long> body) {
        Long employeeId = body.get("employeeId");
        LocalDate today = LocalDate.now();

        Optional<Attendance> existing = attendanceRepository.findByEmployeeIdAndDate(employeeId, today);
        if (existing.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "No check-in record found for today"));
        }

        Attendance attendance = existing.get();
        if (attendance.getCheckOut() != null) {
             return ResponseEntity.badRequest().body(Map.of("message", "Already checked out"));
        }
        
        attendance.setCheckOut(LocalDateTime.now());
        return ResponseEntity.ok(attendanceRepository.save(attendance));
    }
}
