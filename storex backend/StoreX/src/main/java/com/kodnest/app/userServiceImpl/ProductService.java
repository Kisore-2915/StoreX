package com.kodnest.app.userServiceImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.kodnest.app.entities.Category;
import com.kodnest.app.entities.Product;
import com.kodnest.app.entities.ProductImage;
import com.kodnest.app.userServices.ProductServiceContract;
import com.kodnest.app.userrepositories.CategoryRepository;
import com.kodnest.app.userrepositories.ProductImageRepository;
import com.kodnest.app.userrepositories.ProductRepository;

@Service
public class ProductService implements ProductServiceContract{

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageRepository productImageRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Product> getProductsByCategory(String categoryName) {

        if (categoryName != null && !categoryName.trim().isEmpty()) {
            String normalizedCategory = categoryName.trim();

            Optional<Category> categoryOpt =
                    categoryRepository.findByCategoryNameIgnoreCase(normalizedCategory);

            if (categoryOpt.isPresent()) {
                Category category = categoryOpt.get();
                return productRepository
                        .findByCategory_CategoryId(category.getCategoryId());
            } else {
                return new ArrayList<>();
            }

        } else {
            return productRepository.findAll();
        }
    }

    public List<String> getProductImages(Integer productId) {

        List<ProductImage> productImages =
                productImageRepository.findByProduct_ProductId(productId);

        List<String> imageUrls = new ArrayList<>();

        for (ProductImage image : productImages) {
            imageUrls.add(image.getImageUrl());
        }

        return imageUrls;
    }
}
