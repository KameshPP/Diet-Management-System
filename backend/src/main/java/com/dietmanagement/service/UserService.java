package com.dietmanagement.service;

import com.dietmanagement.model.User;
import com.dietmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    public User updateProfile(Long userId, User updates) {
        User user = userRepository.findById(userId).orElseThrow();
        if (updates.getName() != null) user.setName(updates.getName());
        if (updates.getAge() != null) user.setAge(updates.getAge());
        if (updates.getWeight() != null) user.setWeight(updates.getWeight());
        if (updates.getHeight() != null) user.setHeight(updates.getHeight());
        if (updates.getGender() != null) user.setGender(updates.getGender());
        if (updates.getActivityLevel() != null) user.setActivityLevel(updates.getActivityLevel());
        if (updates.getGoal() != null) user.setGoal(updates.getGoal());
        if (updates.getDailyCalorieGoal() != null) user.setDailyCalorieGoal(updates.getDailyCalorieGoal());
        return userRepository.save(user);
    }
}
