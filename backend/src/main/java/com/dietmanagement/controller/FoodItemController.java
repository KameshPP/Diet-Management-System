package com.dietmanagement.controller;

import com.dietmanagement.model.FoodItem;
import com.dietmanagement.model.User;
import com.dietmanagement.service.FoodItemService;
import com.dietmanagement.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/foods")
public class FoodItemController {

    @Autowired
    private FoodItemService foodItemService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<FoodItem>> searchFoods(
            @RequestParam(required = false) String q,
            Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(foodItemService.searchFoods(q, user.getId()));
    }

    @PostMapping("/custom")
    public ResponseEntity<FoodItem> createCustomFood(@RequestBody FoodItem item, Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        return ResponseEntity.ok(foodItemService.createCustomFood(item, user.getId()));
    }
}
