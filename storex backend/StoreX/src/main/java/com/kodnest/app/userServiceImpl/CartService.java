package com.kodnest.app.userServiceImpl;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.kodnest.app.entities.Cart_items;
import com.kodnest.app.entities.Product;
import com.kodnest.app.entities.ProductImage;
import com.kodnest.app.entities.User;
import com.kodnest.app.userServices.CartServiceContract;
import com.kodnest.app.userrepositories.CartRepository;
import com.kodnest.app.userrepositories.ProductImageRepository;
import com.kodnest.app.userrepositories.ProductRepository;
import com.kodnest.app.userrepositories.UserRepository;

@Service
public class CartService implements CartServiceContract{
	ProductRepository productRepository;
	CartRepository cartRepository;
	ProductImageRepository productImageRepository;
	UserRepository userRepository;
	
	public CartService(ProductRepository productRepository, CartRepository cartRepository,
			ProductImageRepository productImageRepository, UserRepository userRepository) {
		super();
		this.productRepository = productRepository;
		this.cartRepository = cartRepository;
		this.productImageRepository = productImageRepository;
		this.userRepository = userRepository;
	}

	public void addToCart(User user, int productId, int quantity) {

	    Product product = productRepository.findById(productId)
	            .orElseThrow(() ->
	                    new IllegalArgumentException("Product not found with ID: " + productId)
	            );

	    // Fetch cart item for this user and product
	    Optional<Cart_items> existingItem = cartRepository.findByUserAndProduct(user.getUserId(), productId);
	    if (existingItem.isPresent()) {
	        Cart_items cartItem = existingItem.get();
	        cartItem.setQuantity(cartItem.getQuantity() + quantity);
	        cartRepository.save(cartItem);
	    } else {
	        Cart_items newItem = new Cart_items(user, product, quantity);
	        cartRepository.save(newItem);
	    }
	}

	@Override
	public Map<String, Object> getCartItems(User authenticatedUser) {
		List<Cart_items> cartItems = cartRepository.findCartItemsWithProductDetails(authenticatedUser.getUserId());
		
		Map<String, Object> response = new HashMap<>();
		
		 response.put("username",authenticatedUser.getUsername());
		 response.put("role", authenticatedUser.getRole().toString());
		 
		// List to hold the product details
		 List<Map<String, Object>> products = new ArrayList<>();
		 double overallTotalPrice = 0;
		 
		 for (Cart_items cartItem : cartItems) {
			 Map<String, Object> productDetails = new HashMap<>();
			 
			// Get product details
		    Product product = cartItem.getProduct();
		    
		 // Fetch product images
	      List<ProductImage> productImages = productImageRepository.findByProduct_ProductId(product.getProductId());
//	      String imageurl;
//	      if(productImages != null && ! productImages.isEmpty()) {
//	    	  imageurl  = productImages.get(0).getImageUrl();
//	      } else {
//	    	  imageurl = "default-image-url";
//	      }
	      
	      String imageUrl = (productImages != null && !productImages.isEmpty()) ? productImages.get(0).getImageUrl() : "default-image-url";
	      // Populate product details
	      productDetails.put("product_id", product.getProductId());
	      productDetails.put("image_url", imageUrl);
	      productDetails.put("name", product.getName());
	      productDetails.put("description", product.getDescription());
	      productDetails.put("price_per_unit", product.getPrice());
	      productDetails.put("quantity", cartItem.getQuantity());
	      productDetails.put("total_price",cartItem.getQuantity() * product.getPrice().doubleValue());
	     
	      // Add to products list
	      products.add(productDetails);

	      // Update overall total price
	      overallTotalPrice += cartItem.getQuantity() * product.getPrice().doubleValue();
		 }
		 // Prepare the final cart response
		 Map<String, Object> cart = new HashMap<>();
		 cart.put("products", products);
		 cart.put("overall_total_price", overallTotalPrice);

		 response.put("cart", cart);

		 return response;
	}

	public void updateCartItemQuantity(User authenticateduser, int productId, int quantity) {
		 User user = userRepository.findById(authenticateduser.getUserId())
		            .orElseThrow(() -> new IllegalArgumentException("User not found"));

		    Product product = productRepository.findById(productId)
		            .orElseThrow(() -> new IllegalArgumentException("Product not found"));

		    // Fetch cart item for this userId and productId
		    Optional<Cart_items> existingItem =
		            cartRepository.findByUserAndProduct(authenticateduser.getUserId(), productId);

		    if (existingItem.isPresent()) {
		    	Cart_items item = existingItem.get();

		        if (quantity == 0) {
		            deleteCartItem(authenticateduser.getUserId(), productId);
		        } else {
		            item.setQuantity(quantity);
		            cartRepository.save(item);
		        }
		    } else {
		    	throw new RuntimeException("Cart Item not found associatd with product and user");
		    }
		}
	
	public void deleteCartItem(int userid, int productId) {
		Product product = productRepository.findById(productId)
				.orElseThrow(() -> new IllegalArgumentException ("User not found"));
		
		cartRepository.deleteCartItem(userid, productId);
	}
	
	public int getCartItemCount(int userId) {
		return cartRepository.countTotalItems(userId);
	}
}
