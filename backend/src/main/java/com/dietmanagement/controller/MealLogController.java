package com.dietmanagement.controller;

import com.dietmanagement.dto.MealLogRequest;
import com.dietmanagement.model.User;
import com.dietmanagement.service.MealLogService;
import com.dietmanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meals")
public class MealLogController {

    @Autowired
    private MealLogService mealLogService;

    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<?> logMeal(@RequestBody MealLogRequest request, Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(mealLogService.logMeal(user.getId(), request));
    }

    @GetMapping("/today")
    public ResponseEntity<Map<String, Object>> getTodayStats(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(mealLogService.getDailyStats(user.getId(), LocalDate.now()));
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<Map<String, Object>> getStatsByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(mealLogService.getDailyStats(user.getId(), date));
    }

    @GetMapping("/weekly")
    public ResponseEntity<List<Map<String, Object>>> getWeeklyStats(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(mealLogService.getWeeklyStats(user.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMealLog(@PathVariable Long id, Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        mealLogService.deleteMealLog(id, user.getId());
        return ResponseEntity.ok(Map.of("message", "Deleted successfully"));
    }
}
