package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.BrandMapper;
import com.eraasoft.revision.mapper.CategoryMapper;
import com.eraasoft.revision.mapper.MenuItemMapper;
import com.eraasoft.revision.mapper.ProductMapper;
import com.eraasoft.revision.mapper.RestaurantMapper;
import com.eraasoft.revision.mapper.ReviewMapper;
import com.eraasoft.revision.model.Product;
import com.eraasoft.revision.model.Restaurant;
import com.eraasoft.revision.model.Review;
import com.eraasoft.revision.model.Vertical;
import com.eraasoft.revision.model.dto.*;
import com.eraasoft.revision.repo.BrandRepo;
import com.eraasoft.revision.repo.CategoryRepo;
import com.eraasoft.revision.repo.MenuItemRepo;
import com.eraasoft.revision.repo.ProductRepo;
import com.eraasoft.revision.repo.RestaurantRepo;
import com.eraasoft.revision.repo.ReviewRepo;
import com.eraasoft.revision.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class CatalogServiceImpl implements CatalogService {

    private final CategoryRepo categoryRepo;
    private final BrandRepo brandRepo;
    private final ProductRepo productRepo;
    private final ReviewRepo reviewRepo;
    private final RestaurantRepo restaurantRepo;
    private final MenuItemRepo menuItemRepo;
    private final CategoryMapper categoryMapper;
    private final BrandMapper brandMapper;
    private final ProductMapper productMapper;
    private final RestaurantMapper restaurantMapper;
    private final ReviewMapper reviewMapper;
    private final MenuItemMapper menuItemMapper;

    @Override
    public List<CategoryDTO> getCategories() {
        return categoryRepo.findAll().stream().map(categoryMapper::toCategoryDTO).toList();
    }

    @Override
    public List<BrandDTO> getBrands() {
        return brandRepo.findAll().stream().map(brandMapper::toBrandDTO).toList();
    }

    @Override
    public PagedResponse<ProductDTO> getProducts(List<String> category, List<String> brand, Long priceMin, Long priceMax, String sort, Vertical vertical, int page, int pageSize) {
        Sort springSort = Sort.unsorted();
        if ("price_asc".equalsIgnoreCase(sort)) {
            springSort = Sort.by(Sort.Direction.ASC, "price");
        } else if ("price_desc".equalsIgnoreCase(sort)) {
            springSort = Sort.by(Sort.Direction.DESC, "price");
        } else if ("rating".equalsIgnoreCase(sort)) {
            springSort = Sort.by(Sort.Direction.DESC, "ratingAvg");
        }

        List<Product> filtered = productRepo.findAll(springSort).stream()
                .filter(p -> !Boolean.FALSE.equals(p.getIsActive()))
                .filter(p -> vertical == null || p.getVertical() == vertical)
                .filter(p -> category == null || category.isEmpty() || (p.getCategory() != null && category.stream().anyMatch(c ->
                        c.equalsIgnoreCase(p.getCategory().getSlug())
                                || c.equalsIgnoreCase(p.getCategory().getName())
                                || String.valueOf(p.getCategory().getId()).equals(c))))
                .filter(p -> brand == null || brand.isEmpty() || (p.getBrand() != null && brand.stream().anyMatch(b ->
                        b.equalsIgnoreCase(p.getBrand().getSlug())
                                || b.equalsIgnoreCase(p.getBrand().getName())
                                || String.valueOf(p.getBrand().getId()).equals(b))))
                .filter(p -> priceMin == null || (p.getPrice() != null && p.getPrice().compareTo(java.math.BigDecimal.valueOf(priceMin)) >= 0))
                .filter(p -> priceMax == null || (p.getPrice() != null && p.getPrice().compareTo(java.math.BigDecimal.valueOf(priceMax)) <= 0))
                .toList();

        int safePage = Math.max(1, page);
        int safeSize = Math.max(1, pageSize);
        int fromIndex = Math.min((safePage - 1) * safeSize, filtered.size());
        int toIndex = Math.min(fromIndex + safeSize, filtered.size());
        List<ProductDTO> items = filtered.subList(fromIndex, toIndex).stream()
                .map(productMapper::toProductDTO)
                .toList();

        return PagedResponse.<ProductDTO>builder()
                .items(items)
                .page(safePage)
                .pageSize(safeSize)
                .total(filtered.size())
                .build();
    }

    @Override
    public ProductDTO getProductById(Long id) {
        Product product = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        return productMapper.toProductDTO(product);
    }

    @Override
    public PagedResponse<ReviewDTO> getProductReviews(Long productId, int page, int pageSize) {
        List<Review> all = reviewRepo.findAll().stream()
                .filter(r -> r.getProduct() != null && r.getProduct().getId().equals(productId))
                .toList();
        int fromIndex = Math.min((Math.max(1, page) - 1) * pageSize, all.size());
        int toIndex = Math.min(fromIndex + pageSize, all.size());
        List<ReviewDTO> items = all.subList(fromIndex, toIndex).stream().map(reviewMapper::toReviewDTO).toList();

        return PagedResponse.<ReviewDTO>builder()
                .items(items)
                .page(page)
                .pageSize(pageSize)
                .total(all.size())
                .build();
    }

    @Override
    public Map<String, Object> getProductReviewSummary(Long productId) {
        List<Review> reviews = reviewRepo.findAll().stream()
                .filter(r -> r.getProduct() != null && r.getProduct().getId().equals(productId))
                .toList();

        double avg = reviews.stream().mapToInt(r -> r.getRating() != null ? r.getRating() : 0).average().orElse(0.0);
        Map<Integer, Long> breakdown = new LinkedHashMap<>();
        for (int star = 5; star >= 1; star--) {
            int finalStar = star;
            breakdown.put(star, reviews.stream().filter(r -> r.getRating() != null && r.getRating() == finalStar).count());
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("averageRating", avg);
        summary.put("reviewCount", reviews.size());
        summary.put("starsBreakdown", breakdown);
        return summary;
    }

    @Override
    public PagedResponse<ProductDTO> getGroceryProducts(int page, int pageSize) {
        Page<Product> productPage = productRepo.findByVerticalAndIsActiveTrue(Vertical.GROCERY, PageRequest.of(Math.max(0, page - 1), pageSize));
        return PagedResponse.<ProductDTO>builder()
                .items(productPage.getContent().stream().map(productMapper::toProductDTO).toList())
                .page(page)
                .pageSize(pageSize)
                .total(productPage.getTotalElements())
                .build();
    }

    private Restaurant resolveRestaurant(String idOrSlug) {
        if ("featured".equalsIgnoreCase(idOrSlug)) {
            return restaurantRepo.findAll().stream()
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        }
        try {
            Long id = Long.valueOf(idOrSlug);
            return restaurantRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Restaurant not found"));
        } catch (NumberFormatException e) {
            throw new RuntimeException("Restaurant not found");
        }
    }

    @Override
    public List<RestaurantDTO> getRestaurants() {
        return restaurantRepo.findAll().stream()
                .map(restaurantMapper::toRestaurantDTO)
                .toList();
    }

    @Override
    public RestaurantDTO getRestaurant(String idOrSlug) {
        return restaurantMapper.toRestaurantDTO(resolveRestaurant(idOrSlug));
    }

    @Override
    public List<MenuItemDTO> getRestaurantMenu(String restaurantIdOrSlug) {
        Restaurant restaurant = resolveRestaurant(restaurantIdOrSlug);
        return menuItemRepo.findAll().stream()
                .filter(m -> m.getRestaurant() != null && m.getRestaurant().getId().equals(restaurant.getId()))
                .map(menuItemMapper::toMenuItemDTO)
                .toList();
    }
}
