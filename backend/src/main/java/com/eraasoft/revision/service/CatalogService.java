package com.eraasoft.revision.service;

import com.eraasoft.revision.model.Vertical;
import com.eraasoft.revision.model.dto.*;

import java.util.List;
import java.util.Map;

public interface CatalogService {
    List<CategoryDTO> getCategories();
    List<BrandDTO> getBrands();
    PagedResponse<ProductDTO> getProducts(List<String> category, List<String> brand, Long priceMin, Long priceMax, String sort, Vertical vertical, int page, int pageSize);
    ProductDTO getProductById(Long id);
    PagedResponse<ReviewDTO> getProductReviews(Long productId, int page, int pageSize);
    Map<String, Object> getProductReviewSummary(Long productId);
    PagedResponse<ProductDTO> getGroceryProducts(int page, int pageSize);
    List<RestaurantDTO> getRestaurants();
    RestaurantDTO getRestaurant(String idOrSlug);
    List<MenuItemDTO> getRestaurantMenu(String restaurantIdOrSlug);
}
