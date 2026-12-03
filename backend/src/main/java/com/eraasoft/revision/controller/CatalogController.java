package com.eraasoft.revision.controller;

import com.eraasoft.revision.model.Vertical;
import com.eraasoft.revision.model.dto.*;
import com.eraasoft.revision.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDTO>> getCategories() {
        return ResponseEntity.ok(catalogService.getCategories());
    }

    @GetMapping("/brands")
    public ResponseEntity<List<BrandDTO>> getBrands() {
        return ResponseEntity.ok(catalogService.getBrands());
    }

    @GetMapping("/products")
    public ResponseEntity<PagedResponse<ProductDTO>> getProducts(
            @RequestParam(required = false) List<String> category,
            @RequestParam(required = false) List<String> brand,
            @RequestParam(required = false) Long priceMin,
            @RequestParam(required = false) Long priceMax,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) Vertical vertical,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return ResponseEntity.ok(catalogService.getProducts(category, brand, priceMin, priceMax, sort, vertical, page, pageSize));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getProductById(id));
    }

    @GetMapping("/products/{id}/reviews")
    public ResponseEntity<PagedResponse<ReviewDTO>> getProductReviews(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(catalogService.getProductReviews(id, page, pageSize));
    }

    @GetMapping("/products/{id}/reviews/summary")
    public ResponseEntity<Map<String, Object>> getProductReviewSummary(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getProductReviewSummary(id));
    }

    @GetMapping("/grocery/products")
    public ResponseEntity<PagedResponse<ProductDTO>> getGroceryProducts(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return ResponseEntity.ok(catalogService.getGroceryProducts(page, pageSize));
    }

    @GetMapping("/restaurants")
    public ResponseEntity<List<RestaurantDTO>> getRestaurants() {
        return ResponseEntity.ok(catalogService.getRestaurants());
    }

    @GetMapping("/restaurants/{id}")
    public ResponseEntity<RestaurantDTO> getRestaurant(@PathVariable String id) {
        return ResponseEntity.ok(catalogService.getRestaurant(id));
    }

    @GetMapping("/restaurants/{id}/menu")
    public ResponseEntity<List<MenuItemDTO>> getRestaurantMenu(@PathVariable String id) {
        return ResponseEntity.ok(catalogService.getRestaurantMenu(id));
    }
}
