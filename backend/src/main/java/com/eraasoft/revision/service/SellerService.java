package com.eraasoft.revision.service;

import com.eraasoft.revision.model.dto.*;

import java.util.List;
import java.util.Map;

public interface SellerService {
    List<ProductDTO> getSellerProducts(Long userId);
    ProductDTO createProduct(Long userId, ProductDTO dto);
    ProductDTO updateProduct(Long userId, Long productId, ProductDTO dto);
    DiscountDTO applyDiscount(Long userId, Long productId, DiscountDTO dto);
    void removeDiscount(Long userId, Long productId);
    CompanyDTO getCompany(Long userId);
    CompanyDTO updateCompany(Long userId, CompanyDTO dto);
    CompanyDTO uploadCompanyLogo(Long userId, String logoUrl);
    List<DeliveryZoneDTO> getShippingZones(Long userId);
    List<DeliveryZoneDTO> updateShippingZones(Long userId, List<DeliveryZoneDTO> zones);
    NotificationPreferenceDTO getSellerNotifications(Long userId);
    NotificationPreferenceDTO updateSellerNotifications(Long userId, NotificationPreferenceDTO dto);
    Map<String, Object> getDashboardSummary(Long userId);
}
