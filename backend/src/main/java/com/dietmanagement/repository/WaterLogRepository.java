package com.dietmanagement.repository;

import com.dietmanagement.model.WaterLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface WaterLogRepository extends JpaRepository<WaterLog, Long> {

    List<WaterLog> findByUserIdAndLogDateOrderByLoggedAtDesc(Long userId, LocalDate logDate);

    @Query("SELECT SUM(w.amount) FROM WaterLog w WHERE w.user.id = :userId AND w.logDate = :date")
    Double sumAmountByUserAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    List<WaterLog> findByUserIdAndLogDateBetweenOrderByLogDateDesc(Long userId, LocalDate startDate, LocalDate endDate);
}
