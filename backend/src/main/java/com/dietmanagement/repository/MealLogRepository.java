package com.dietmanagement.repository;

import com.dietmanagement.model.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface MealLogRepository extends JpaRepository<MealLog, Long> {

    List<MealLog> findByUserIdAndLogDateOrderByLoggedAtDesc(Long userId, LocalDate logDate);

    List<MealLog> findByUserIdAndLogDateBetweenOrderByLogDateDesc(Long userId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT SUM(m.calories) FROM MealLog m WHERE m.user.id = :userId AND m.logDate = :date")
    Double sumCaloriesByUserAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT m.mealType, SUM(m.calories) FROM MealLog m WHERE m.user.id = :userId AND m.logDate = :date GROUP BY m.mealType")
    List<Object[]> sumCaloriesByMealTypeForDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    void deleteByIdAndUserId(Long id, Long userId);
}
