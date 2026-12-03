package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.AnnouncementMapper;
import com.eraasoft.revision.mapper.CategoryMapper;
import com.eraasoft.revision.mapper.DeliveryLocationMapper;
import com.eraasoft.revision.mapper.ProductMapper;
import com.eraasoft.revision.mapper.RestaurantMapper;
import com.eraasoft.revision.model.DeliveryLocation;
import com.eraasoft.revision.model.Product;
import com.eraasoft.revision.model.User;
import com.eraasoft.revision.model.Vertical;
import com.eraasoft.revision.model.dto.DeliveryLocationDTO;
import com.eraasoft.revision.model.dto.PagedResponse;
import com.eraasoft.revision.model.dto.ProductDTO;
import com.eraasoft.revision.repo.AnnouncementRepo;
import com.eraasoft.revision.repo.CategoryRepo;
import com.eraasoft.revision.repo.DeliveryLocationRepo;
import com.eraasoft.revision.repo.ProductRepo;
import com.eraasoft.revision.repo.RestaurantRepo;
import com.eraasoft.revision.repo.UserRepo;
import com.eraasoft.revision.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HomeServiceImpl implements HomeService {

    private final AnnouncementRepo announcementRepo;
    private final CategoryRepo categoryRepo;
    private final ProductRepo productRepo;
    private final RestaurantRepo restaurantRepo;
    private final DeliveryLocationRepo deliveryLocationRepo;
    private final UserRepo userRepo;
    private final AnnouncementMapper announcementMapper;
    private final CategoryMapper categoryMapper;
    private final ProductMapper productMapper;
    private final RestaurantMapper restaurantMapper;
    private final DeliveryLocationMapper deliveryLocationMapper;

    @Override
    public Map<String, Object> getHomeData() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("announcements", announcementRepo.findAll().stream().map(announcementMapper::toAnnouncementDTO).toList());
        data.put("categories", categoryRepo.findAll().stream().map(categoryMapper::toCategoryDTO).toList());
        List<ProductDTO> retail = productRepo.findByVerticalAndIsActiveTrue(Vertical.RETAIL, PageRequest.of(0, 12))
                .getContent().stream().map(productMapper::toProductDTO).toList();
        if (retail.isEmpty()) {
            retail = productRepo.findAll(PageRequest.of(0, 12)).getContent().stream().map(productMapper::toProductDTO).toList();
        }
        data.put("featuredProducts", retail);
        data.put("groceries", productRepo.findByVerticalAndIsActiveTrue(Vertical.GROCERY, PageRequest.of(0, 8))
                .getContent().stream().map(productMapper::toProductDTO).toList());
        data.put("restaurants", restaurantRepo.findAll(PageRequest.of(0, 4))
                .getContent().stream().map(restaurantMapper::toRestaurantDTO).toList());
        return data;
    }

    @Override
    public PagedResponse<ProductDTO> search(String q, String category, int page, int pageSize) {
        List<ProductDTO> filtered = productRepo.findAll().stream()
                .filter(p -> !Boolean.FALSE.equals(p.getIsActive()))
                .filter(p -> q == null || q.isBlank()
                        || (p.getName() != null && p.getName().toLowerCase().contains(q.toLowerCase()))
                        || (p.getDescription() != null && p.getDescription().toLowerCase().contains(q.toLowerCase())))
                .filter(p -> category == null || category.isBlank()
                        || (p.getCategory() != null && (category.equalsIgnoreCase(p.getCategory().getSlug()) || category.equalsIgnoreCase(p.getCategory().getName()))))
                .map(productMapper::toProductDTO)
                .toList();

        int safePage = Math.max(1, page);
        int safeSize = Math.max(1, pageSize);
        int fromIndex = Math.min((safePage - 1) * safeSize, filtered.size());
        int toIndex = Math.min(fromIndex + safeSize, filtered.size());
        return PagedResponse.<ProductDTO>builder()
                .items(filtered.subList(fromIndex, toIndex))
                .page(safePage)
                .pageSize(safeSize)
                .total(filtered.size())
                .build();
    }

    @Override
    public DeliveryLocationDTO getDeliveryLocation(Long userId) {
        return deliveryLocationRepo.findAll().stream()
                .filter(d -> userId == null || (d.getUser() != null && d.getUser().getId().equals(userId)))
                .findFirst()
                .map(deliveryLocationMapper::toDeliveryLocationDTO)
                .orElse(null);
    }

    @Override
    @Transactional
    public DeliveryLocationDTO updateDeliveryLocation(Long userId, DeliveryLocationDTO dto) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        DeliveryLocation location = deliveryLocationRepo.findAll().stream()
                .filter(d -> d.getUser() != null && d.getUser().getId().equals(userId))
                .findFirst()
                .orElse(new DeliveryLocation());

        location.setUser(user);
        location.setDisplayText(dto.getDisplayText());
        return deliveryLocationMapper.toDeliveryLocationDTO(deliveryLocationRepo.save(location));
    }
}
