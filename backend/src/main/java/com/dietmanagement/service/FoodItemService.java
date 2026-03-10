package com.dietmanagement.service;

import com.dietmanagement.model.FoodItem;
import com.dietmanagement.model.User;
import com.dietmanagement.repository.FoodItemRepository;
import com.dietmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.util.List;

@Service
public class FoodItemService {

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private UserRepository userRepository;

    public List<FoodItem> searchFoods(String query, Long userId) {
        if (query == null || query.isBlank()) {
            return foodItemRepository.findAllAvailableForUser(userId);
        }
        return foodItemRepository.searchByNameForUser(query, userId);
    }

    public FoodItem createCustomFood(FoodItem item, Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        item.setIsCustom(true);
        item.setCreatedBy(user);
        return foodItemRepository.save(item);
    }

    public List<FoodItem> getAllFoods(Long userId) {
        return foodItemRepository.findAllAvailableForUser(userId);
    }

    @PostConstruct
    public void seedDefaultFoods() {
        if (foodItemRepository.count() == 0) {
            List<FoodItem> defaults = List.of(
                FoodItem.builder().name("Brown Rice").category("Grains").caloriesPer100g(111.0).proteinPer100g(2.6).carbsPer100g(23.0).fatPer100g(0.9).fiberPer100g(1.8).isCustom(false).build(),
                FoodItem.builder().name("White Rice").category("Grains").caloriesPer100g(130.0).proteinPer100g(2.7).carbsPer100g(28.0).fatPer100g(0.3).fiberPer100g(0.4).isCustom(false).build(),
                FoodItem.builder().name("Oatmeal").category("Grains").caloriesPer100g(68.0).proteinPer100g(2.4).carbsPer100g(12.0).fatPer100g(1.4).fiberPer100g(1.7).isCustom(false).build(),
                FoodItem.builder().name("Whole Wheat Bread").category("Grains").caloriesPer100g(247.0).proteinPer100g(13.0).carbsPer100g(41.0).fatPer100g(4.2).fiberPer100g(7.0).isCustom(false).build(),
                FoodItem.builder().name("Chicken Breast").category("Protein").caloriesPer100g(165.0).proteinPer100g(31.0).carbsPer100g(0.0).fatPer100g(3.6).fiberPer100g(0.0).isCustom(false).build(),
                FoodItem.builder().name("Salmon").category("Protein").caloriesPer100g(208.0).proteinPer100g(20.0).carbsPer100g(0.0).fatPer100g(13.0).fiberPer100g(0.0).isCustom(false).build(),
                FoodItem.builder().name("Egg").category("Protein").caloriesPer100g(155.0).proteinPer100g(13.0).carbsPer100g(1.1).fatPer100g(11.0).fiberPer100g(0.0).isCustom(false).build(),
                FoodItem.builder().name("Tuna (canned)").category("Protein").caloriesPer100g(116.0).proteinPer100g(26.0).carbsPer100g(0.0).fatPer100g(1.0).fiberPer100g(0.0).isCustom(false).build(),
                FoodItem.builder().name("Lentils").category("Legumes").caloriesPer100g(116.0).proteinPer100g(9.0).carbsPer100g(20.0).fatPer100g(0.4).fiberPer100g(7.9).isCustom(false).build(),
                FoodItem.builder().name("Chickpeas").category("Legumes").caloriesPer100g(164.0).proteinPer100g(8.9).carbsPer100g(27.0).fatPer100g(2.6).fiberPer100g(7.6).isCustom(false).build(),
                FoodItem.builder().name("Banana").category("Fruits").caloriesPer100g(89.0).proteinPer100g(1.1).carbsPer100g(23.0).fatPer100g(0.3).fiberPer100g(2.6).isCustom(false).build(),
                FoodItem.builder().name("Apple").category("Fruits").caloriesPer100g(52.0).proteinPer100g(0.3).carbsPer100g(14.0).fatPer100g(0.2).fiberPer100g(2.4).isCustom(false).build(),
                FoodItem.builder().name("Orange").category("Fruits").caloriesPer100g(47.0).proteinPer100g(0.9).carbsPer100g(12.0).fatPer100g(0.1).fiberPer100g(2.4).isCustom(false).build(),
                FoodItem.builder().name("Broccoli").category("Vegetables").caloriesPer100g(34.0).proteinPer100g(2.8).carbsPer100g(7.0).fatPer100g(0.4).fiberPer100g(2.6).isCustom(false).build(),
                FoodItem.builder().name("Spinach").category("Vegetables").caloriesPer100g(23.0).proteinPer100g(2.9).carbsPer100g(3.6).fatPer100g(0.4).fiberPer100g(2.2).isCustom(false).build(),
                FoodItem.builder().name("Sweet Potato").category("Vegetables").caloriesPer100g(86.0).proteinPer100g(1.6).carbsPer100g(20.0).fatPer100g(0.1).fiberPer100g(3.0).isCustom(false).build(),
                FoodItem.builder().name("Milk (whole)").category("Dairy").caloriesPer100g(61.0).proteinPer100g(3.2).carbsPer100g(4.8).fatPer100g(3.3).fiberPer100g(0.0).isCustom(false).build(),
                FoodItem.builder().name("Greek Yogurt").category("Dairy").caloriesPer100g(59.0).proteinPer100g(10.0).carbsPer100g(3.6).fatPer100g(0.4).fiberPer100g(0.0).isCustom(false).build(),
                FoodItem.builder().name("Almonds").category("Nuts").caloriesPer100g(579.0).proteinPer100g(21.0).carbsPer100g(22.0).fatPer100g(50.0).fiberPer100g(12.5).isCustom(false).build(),
                FoodItem.builder().name("Olive Oil").category("Fats").caloriesPer100g(884.0).proteinPer100g(0.0).carbsPer100g(0.0).fatPer100g(100.0).fiberPer100g(0.0).isCustom(false).build()
            );
            foodItemRepository.saveAll(defaults);
        }
    }
}
