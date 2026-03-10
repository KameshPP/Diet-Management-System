package com.dietmanagement.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class MealLogRequest {
    private Long foodItemId;
    private String mealType;
    private Double quantity;
    private LocalDate logDate;
}
