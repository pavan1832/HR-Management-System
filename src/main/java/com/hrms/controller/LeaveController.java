package com.hrms.controller;

import com.hrms.model.Leave;
import com.hrms.repository.LeaveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    @Autowired
    private LeaveRepository leaveRepository;

    @GetMapping
    public List<Leave> getAll(@RequestParam(required = false) Long employeeId,
                              @RequestParam(required = false) String status) {
        if (employeeId != null) {
            return leaveRepository.findByEmployeeId(employeeId);
        }
        if (status != null) {
            return leaveRepository.findByStatus(status);
        }
        return leaveRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Leave leave) {
        if (leave.getStatus() == null) {
            leave.setStatus("PENDING");
        }
        return ResponseEntity.status(201).body(leaveRepository.save(leave));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return leaveRepository.findById(id).map(leave -> {
            leave.setStatus(body.get("status"));
            return ResponseEntity.ok(leaveRepository.save(leave));
        }).orElse(ResponseEntity.notFound().build());
    }
}
