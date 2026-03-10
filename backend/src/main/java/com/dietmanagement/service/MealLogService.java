package com.dietmanagement.service;

import com.dietmanagement.dto.MealLogRequest;
import com.dietmanagement.model.*;
import com.dietmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.*;

@Service
public class MealLogService {

    @Autowired
    private MealLogRepository mealLogRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private UserRepository userRepository;

    public MealLog logMeal(Long userId, MealLogRequest request) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        FoodItem food = foodItemRepository.findById(request.getFoodItemId())
                .orElseThrow(() -> new RuntimeException("Food item not found"));

        double factor = request.getQuantity() / 100.0;

        MealLog log = MealLog.builder()
                .user(user)
                .foodItem(food)
                .mealType(request.getMealType())
                .quantity(request.getQuantity())
                .calories(food.getCaloriesPer100g() * factor)
                .protein(food.getProteinPer100g() != null ? food.getProteinPer100g() * factor : 0)
                .carbs(food.getCarbsPer100g() != null ? food.getCarbsPer100g() * factor : 0)
                .fat(food.getFatPer100g() != null ? food.getFatPer100g() * factor : 0)
                .logDate(request.getLogDate() != null ? request.getLogDate() : LocalDate.now())
                .build();

        return mealLogRepository.save(log);
    }

    public List<MealLog> getMealsByDate(Long userId, LocalDate date) {
        return mealLogRepository.findByUserIdAndLogDateOrderByLoggedAtDesc(userId, date);
    }

    public Map<String, Object> getDailyStats(Long userId, LocalDate date) {
        List<MealLog> logs = getMealsByDate(userId, date);
        double totalCalories = logs.stream().mapToDouble(m -> m.getCalories() != null ? m.getCalories() : 0).sum();
        double totalProtein = logs.stream().mapToDouble(m -> m.getProtein() != null ? m.getProtein() : 0).sum();
        double totalCarbs = logs.stream().mapToDouble(m -> m.getCarbs() != null ? m.getCarbs() : 0).sum();
        double totalFat = logs.stream().mapToDouble(m -> m.getFat() != null ? m.getFat() : 0).sum();

        Map<String, Double> byMealType = new HashMap<>();
        for (MealLog log : logs) {
            byMealType.merge(log.getMealType(), log.getCalories() != null ? log.getCalories() : 0, Double::sum);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCalories", Math.round(totalCalories * 10.0) / 10.0);
        stats.put("totalProtein", Math.round(totalProtein * 10.0) / 10.0);
        stats.put("totalCarbs", Math.round(totalCarbs * 10.0) / 10.0);
        stats.put("totalFat", Math.round(totalFat * 10.0) / 10.0);
        stats.put("byMealType", byMealType);
        stats.put("logs", logs);
        return stats;
    }

    @Transactional
    public void deleteMealLog(Long logId, Long userId) {
        mealLogRepository.deleteByIdAndUserId(logId, userId);
    }

    public List<Map<String, Object>> getWeeklyStats(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate weekAgo = today.minusDays(6);
        List<MealLog> logs = mealLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateDesc(userId, weekAgo, today);

        Map<LocalDate, Double> dailyCalories = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            dailyCalories.put(today.minusDays(i), 0.0);
        }

        for (MealLog log : logs) {
            dailyCalories.merge(log.getLogDate(), log.getCalories() != null ? log.getCalories() : 0, Double::sum);
        }

        List<Map<String, Object>> result = new ArrayList<>();
        dailyCalories.forEach((date, cal) -> {
            Map<String, Object> entry = new HashMap<>();
            entry.put("date", date.toString());
            entry.put("calories", Math.round(cal * 10.0) / 10.0);
            result.add(entry);
        });
        return result;
    }
}
