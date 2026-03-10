package com.dietmanagement.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private Integer age;
    private Double weight;
    private Double height;
    private String gender;
    private String activityLevel;
    private String goal;
}
