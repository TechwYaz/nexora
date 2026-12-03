package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.*;
import com.eraasoft.revision.model.*;
import com.eraasoft.revision.model.dto.*;
import com.eraasoft.revision.repo.*;
import com.eraasoft.revision.service.SellerService;
import com.eraasoft.revision.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SellerServiceImpl implements SellerService {

    private final ProductRepo productRepo;
    private final CompanyRepo companyRepo;
    private final DiscountRepo discountRepo;
    private final DeliveryZoneRepo deliveryZoneRepo;
    private final OrderRepo orderRepo;
    private final UserRepo userRepo;
    private final CategoryRepo categoryRepo;
    private final BrandRepo brandRepo;
    private final UserService userService;
    private final ProductMapper productMapper;
    private final CompanyMapper companyMapper;
    private final DiscountMapper discountMapper;
    private final DeliveryZoneMapper deliveryZoneMapper;

    private Company getOrCreateCompany(Long userId) {
        return companyRepo.findAll().stream()
                .filter(c -> c.getOwner() != null && c.getOwner().getId().equals(userId))
                .findFirst()
                .orElseGet(() -> {
                    User owner = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
                    Company company = new Company();
                    company.setOwner(owner);
                    company.setName("My Store");
                    return companyRepo.save(company);
                });
    }

    @Override
    public List<ProductDTO> getSellerProducts(Long userId) {
        Company company = getOrCreateCompany(userId);
        return productRepo.findByCompanyId(company.getId()).stream()
                .map(productMapper::toProductDTO)
                .toList();
    }

    @Override
    @Transactional
    public ProductDTO createProduct(Long userId, ProductDTO dto) {
        Company company = getOrCreateCompany(userId);
        Product product = productMapper.toProduct(dto);
        product.setCompany(company);
        product.setCategory(dto.getCategoryId() != null ? categoryRepo.findById(dto.getCategoryId()).orElse(null) : null);
        product.setBrand(dto.getBrandId() != null ? brandRepo.findById(dto.getBrandId()).orElse(null) : null);
        product.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        if (product.getSlug() == null || product.getSlug().isBlank()) {
            String baseSlug = (product.getName() != null ? product.getName() : "product")
                    .toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
            product.setSlug((baseSlug.isEmpty() ? "product" : baseSlug) + "-" + System.currentTimeMillis());
        }
        if (product.getRatingAvg() == null) product.setRatingAvg(java.math.BigDecimal.ZERO);
        if (product.getReviewCount() == null) product.setReviewCount(0);
        if (product.getCreatedAt() == null) product.setCreatedAt(java.time.LocalDateTime.now());
        product.setUpdatedAt(java.time.LocalDateTime.now());
        // MapStruct creates the child DTOs but cannot establish the owning side
        // of their relationship. Set it before cascading the new product.
        if (product.getPriceTiers() != null) {
            product.getPriceTiers().forEach(tier -> tier.setProduct(product));
        }
        if (product.getImages() != null) {
            product.getImages().forEach(image -> image.setProduct(product));
        }
        if (product.getColors() != null) {
            product.getColors().forEach(color -> color.setProduct(product));
        }
        if (product.getFeatures() != null) {
            product.getFeatures().forEach(feature -> feature.setProduct(product));
        }
        if (product.getSpecs() != null) {
            product.getSpecs().forEach(spec -> spec.setProduct(product));
        }
        if (product.getDiscounts() != null) {
            product.getDiscounts().forEach(discount -> discount.setProduct(product));
        }
        return productMapper.toProductDTO(productRepo.save(product));
    }

    @Override
    @Transactional
    public ProductDTO updateProduct(Long userId, Long productId, ProductDTO dto) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (dto.getName() != null) product.setName(dto.getName());
        if (dto.getPrice() != null) product.setPrice(dto.getPrice());
        if (dto.getStock() != null) product.setStock(dto.getStock());
        if (dto.getDescription() != null) product.setDescription(dto.getDescription());
        return productMapper.toProductDTO(productRepo.save(product));
    }

    @Override
    @Transactional
    public DiscountDTO applyDiscount(Long userId, Long productId, DiscountDTO dto) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        Discount discount = discountMapper.toDiscount(dto);
        discount.setProduct(product);
        return discountMapper.toDiscountDTO(discountRepo.save(discount));
    }

    @Override
    @Transactional
    public void removeDiscount(Long userId, Long productId) {
        List<Discount> discounts = discountRepo.findAll().stream()
                .filter(d -> d.getProduct() != null && d.getProduct().getId().equals(productId))
                .toList();
        discountRepo.deleteAll(discounts);
    }

    @Override
    public CompanyDTO getCompany(Long userId) {
        return companyMapper.toCompanyDTO(getOrCreateCompany(userId));
    }

    @Override
    @Transactional
    public CompanyDTO updateCompany(Long userId, CompanyDTO dto) {
        Company company = getOrCreateCompany(userId);
        company.setName(dto.getName());
        company.setLegalName(dto.getLegalName());
        company.setTaxId(dto.getTaxId());
        company.setAddress(dto.getAddress());
        company.setContactEmail(dto.getContactEmail());
        company.setPhone(dto.getPhone());
        return companyMapper.toCompanyDTO(companyRepo.save(company));
    }

    @Override
    @Transactional
    public CompanyDTO uploadCompanyLogo(Long userId, String logoUrl) {
        Company company = getOrCreateCompany(userId);
        company.setLogoUrl(logoUrl);
        return companyMapper.toCompanyDTO(companyRepo.save(company));
    }

    @Override
    public List<DeliveryZoneDTO> getShippingZones(Long userId) {
        Company company = getOrCreateCompany(userId);
        return deliveryZoneRepo.findAll().stream()
                .filter(z -> z.getCompany() != null && z.getCompany().getId().equals(company.getId()))
                .map(deliveryZoneMapper::toDeliveryZoneDTO)
                .toList();
    }

    @Override
    @Transactional
    public List<DeliveryZoneDTO> updateShippingZones(Long userId, List<DeliveryZoneDTO> zones) {
        Company company = getOrCreateCompany(userId);
        List<DeliveryZone> existing = deliveryZoneRepo.findAll().stream()
                .filter(z -> z.getCompany() != null && z.getCompany().getId().equals(company.getId()))
                .toList();
        deliveryZoneRepo.deleteAll(existing);

        List<DeliveryZone> toSave = zones.stream().map(dto -> {
            DeliveryZone zone = deliveryZoneMapper.toDeliveryZone(dto);
            zone.setCompany(company);
            return zone;
        }).toList();
        return deliveryZoneRepo.saveAll(toSave).stream().map(deliveryZoneMapper::toDeliveryZoneDTO).toList();
    }

    @Override
    public NotificationPreferenceDTO getSellerNotifications(Long userId) {
        return userService.getNotificationPreferences(userId);
    }

    @Override
    public NotificationPreferenceDTO updateSellerNotifications(Long userId, NotificationPreferenceDTO dto) {
        return userService.updateNotificationPreferences(userId, dto);
    }

    @Override
    public Map<String, Object> getDashboardSummary(Long userId) {
        Company company = getOrCreateCompany(userId);
        int productCount = productRepo.findByCompanyId(company.getId()).size();
        long totalOrders = orderRepo.count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("companyName", company.getName());
        summary.put("totalProducts", productCount);
        summary.put("totalOrders", totalOrders);
        return summary;
    }
}
