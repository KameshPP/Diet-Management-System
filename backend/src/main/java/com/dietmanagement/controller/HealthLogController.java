package com.dietmanagement.controller;

import com.dietmanagement.model.User;
import com.dietmanagement.service.HealthLogService;
import com.dietmanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthLogController {

    @Autowired
    private HealthLogService healthLogService;

    @Autowired
    private UserService userService;

    @PostMapping("/water")
    public ResponseEntity<?> logWater(@RequestBody Map<String, Object> body, Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        Double amount = Double.valueOf(body.get("amount").toString());
        LocalDate date = body.containsKey("date") ? LocalDate.parse(body.get("date").toString()) : LocalDate.now();
        return ResponseEntity.ok(healthLogService.logWater(user.getId(), amount, date));
    }

    @GetMapping("/water/today")
    public ResponseEntity<?> getTodayWater(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(healthLogService.getWaterStats(user.getId(), LocalDate.now()));
    }

    @PostMapping("/weight")
    public ResponseEntity<?> logWeight(@RequestBody Map<String, Object> body, Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        Double weight = Double.valueOf(body.get("weight").toString());
        String note = body.containsKey("note") ? body.get("note").toString() : null;
        LocalDate date = body.containsKey("date") ? LocalDate.parse(body.get("date").toString()) : LocalDate.now();
        return ResponseEntity.ok(healthLogService.logWeight(user.getId(), weight, note, date));
    }

    @GetMapping("/weight/history")
    public ResponseEntity<?> getWeightHistory(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(healthLogService.getWeightHistory(user.getId()));
    }

    @GetMapping("/weight/range")
    public ResponseEntity<?> getWeightRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end,
            Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(healthLogService.getWeightInRange(user.getId(), start, end));
    }
}
