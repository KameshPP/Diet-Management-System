package com.dietmanagement.repository;

import com.dietmanagement.model.WeightLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WeightLogRepository extends JpaRepository<WeightLog, Long> {

    List<WeightLog> findByUserIdOrderByLogDateDesc(Long userId);

    Optional<WeightLog> findTopByUserIdOrderByLogDateDesc(Long userId);

    List<WeightLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(Long userId, LocalDate startDate, LocalDate endDate);

    Optional<WeightLog> findByUserIdAndLogDate(Long userId, LocalDate logDate);
}
