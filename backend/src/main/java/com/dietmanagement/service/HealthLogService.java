package com.dietmanagement.service;

import com.dietmanagement.model.*;
import com.dietmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;

@Service
public class HealthLogService {

    @Autowired
    private WaterLogRepository waterLogRepository;

    @Autowired
    private WeightLogRepository weightLogRepository;

    @Autowired
    private UserRepository userRepository;

    public WaterLog logWater(Long userId, Double amount, LocalDate date) {
        User user = userRepository.findById(userId).orElseThrow();
        WaterLog log = WaterLog.builder()
                .user(user)
                .amount(amount)
                .logDate(date != null ? date : LocalDate.now())
                .build();
        return waterLogRepository.save(log);
    }

    public Map<String, Object> getWaterStats(Long userId, LocalDate date) {
        Double total = waterLogRepository.sumAmountByUserAndDate(userId, date);
        List<WaterLog> logs = waterLogRepository.findByUserIdAndLogDateOrderByLoggedAtDesc(userId, date);
        Map<String, Object> result = new HashMap<>();
        result.put("totalAmount", total != null ? Math.round(total * 10.0) / 10.0 : 0.0);
        result.put("logs", logs);
        return result;
    }

    public WeightLog logWeight(Long userId, Double weight, String note, LocalDate date) {
        User user = userRepository.findById(userId).orElseThrow();
        LocalDate logDate = date != null ? date : LocalDate.now();

        Optional<WeightLog> existing = weightLogRepository.findByUserIdAndLogDate(userId, logDate);
        if (existing.isPresent()) {
            WeightLog log = existing.get();
            log.setWeight(weight);
            log.setNote(note);
            return weightLogRepository.save(log);
        }

        WeightLog log = WeightLog.builder()
                .user(user)
                .weight(weight)
                .note(note)
                .logDate(logDate)
                .build();
        return weightLogRepository.save(log);
    }

    public List<WeightLog> getWeightHistory(Long userId) {
        return weightLogRepository.findByUserIdOrderByLogDateDesc(userId);
    }

    public List<WeightLog> getWeightInRange(Long userId, LocalDate start, LocalDate end) {
        return weightLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateAsc(userId, start, end);
    }
}
