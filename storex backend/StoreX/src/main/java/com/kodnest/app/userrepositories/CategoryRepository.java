package com.kodnest.app.userrepositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kodnest.app.entities.Category;

public interface CategoryRepository extends JpaRepository<Category, Integer>{
   Optional<Category> findByCategoryName(String categoryName);
   Optional<Category> findByCategoryNameIgnoreCase(String categoryName);
}
