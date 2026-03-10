package com.dietmanagement.controller;

import com.dietmanagement.model.User;
import com.dietmanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody User updates, Authentication auth) {
        User current = userService.getUserByEmail(auth.getName());
        if (!current.getId().equals(id)) {
            return ResponseEntity.status(403).body("Forbidden");
        }
        return ResponseEntity.ok(userService.updateProfile(id, updates));
    }
}
