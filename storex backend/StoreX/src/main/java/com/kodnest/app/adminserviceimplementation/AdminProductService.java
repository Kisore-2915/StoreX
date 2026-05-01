package com.kodnest.app.adminserviceimplementation;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.kodnest.app.adminservices.AdminProductServiceContract;
import com.kodnest.app.entities.Category;
import com.kodnest.app.entities.Product;
import com.kodnest.app.entities.ProductImage;
import com.kodnest.app.userrepositories.CategoryRepository;
import com.kodnest.app.userrepositories.ProductImageRepository;
import com.kodnest.app.userrepositories.ProductRepository;

@Service
public class AdminProductService implements AdminProductServiceContract{

	private ProductRepository productRepository;
	private ProductImageRepository imageRepository;
	private CategoryRepository categoryRepository;
	
	public AdminProductService(ProductRepository productRepository, ProductImageRepository imageRepository,
			CategoryRepository categoryRepository) {
		super();
		this.productRepository = productRepository;
		this.imageRepository = imageRepository;
		this.categoryRepository = categoryRepository;
	}

	@Override
	public Product addProductWithImage(String name, String description, Double price, Integer stock, Integer categoryId,
			String imageUrl) {
		
		//step 1 check if category exist using categoryId
		
		 Optional<Category> category = categoryRepository.findById(categoryId);
		//if exist create product and add all the values to all attributes to product
		 if (category.isEmpty()) {
	            throw new IllegalArgumentException("Invalid category ID");
	        }
		 Product product = new Product(name, description, BigDecimal.valueOf(price), stock, category.get(), LocalDateTime.now(), LocalDateTime.now());
		
		//save product
		 Product savedProduct = productRepository.save(product);
		//check if image url is null or blank or empty
		//if image url exist create ProductImage and set values to attributes and save productImage
		 if (imageUrl != null && !imageUrl.isEmpty()) {
			 ProductImage image = new ProductImage(savedProduct, imageUrl);
			 imageRepository.save(image);
		 }
		
		return savedProduct;
	}

	@Override
	public void deleteProduct(Integer productId) {
		
	   if (!productRepository.existsById(productId)) {
		    throw new IllegalArgumentException("Product not found");
		}
		
		// Delete associated product images
		imageRepository.deleteByProductId(productId);

		// Delete the product
        productRepository.deleteById(productId);
	}

}
