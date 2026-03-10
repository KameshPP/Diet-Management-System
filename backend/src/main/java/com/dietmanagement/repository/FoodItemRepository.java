package com.dietmanagement.repository;

import com.dietmanagement.model.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {

    @Query("SELECT f FROM FoodItem f WHERE f.isCustom = false OR f.createdBy.id = :userId")
    List<FoodItem> findAllAvailableForUser(@Param("userId") Long userId);

    List<FoodItem> findByNameContainingIgnoreCaseAndIsCustomFalse(String name);

    @Query("SELECT f FROM FoodItem f WHERE (f.isCustom = false OR f.createdBy.id = :userId) AND LOWER(f.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<FoodItem> searchByNameForUser(@Param("name") String name, @Param("userId") Long userId);

    List<FoodItem> findByCategory(String category);
}
