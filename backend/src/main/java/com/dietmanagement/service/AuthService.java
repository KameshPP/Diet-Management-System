package com.dietmanagement.service;

import com.dietmanagement.config.JwtUtil;
import com.dietmanagement.dto.*;
import com.dietmanagement.model.User;
import com.dietmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        int calorieGoal = calculateCalorieGoal(request);

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .age(request.getAge())
                .weight(request.getWeight())
                .height(request.getHeight())
                .gender(request.getGender())
                .activityLevel(request.getActivityLevel())
                .goal(request.getGoal())
                .dailyCalorieGoal(calorieGoal)
                .build();

        userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getName(), user.getEmail(), user.getId());
    }

    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getName(), user.getEmail(), user.getId());
    }

    private int calculateCalorieGoal(RegisterRequest req) {
        if (req.getWeight() == null || req.getHeight() == null || req.getAge() == null) return 2000;

        double bmr;
        if ("male".equalsIgnoreCase(req.getGender())) {
            bmr = 10 * req.getWeight() + 6.25 * req.getHeight() - 5 * req.getAge() + 5;
        } else {
            bmr = 10 * req.getWeight() + 6.25 * req.getHeight() - 5 * req.getAge() - 161;
        }

        double multiplier = switch (req.getActivityLevel() != null ? req.getActivityLevel() : "moderate") {
            case "sedentary" -> 1.2;
            case "light" -> 1.375;
            case "active" -> 1.55;
            case "very_active" -> 1.725;
            default -> 1.465;
        };

        double tdee = bmr * multiplier;

        return (int) switch (req.getGoal() != null ? req.getGoal() : "maintain") {
            case "lose" -> tdee - 500;
            case "gain" -> tdee + 300;
            default -> tdee;
        };
    }
}
