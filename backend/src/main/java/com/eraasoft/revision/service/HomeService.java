package com.eraasoft.revision.service;

import com.eraasoft.revision.model.dto.DeliveryLocationDTO;
import com.eraasoft.revision.model.dto.PagedResponse;
import com.eraasoft.revision.model.dto.ProductDTO;

import java.util.Map;

public interface HomeService {
    Map<String, Object> getHomeData();
    PagedResponse<ProductDTO> search(String q, String category, int page, int pageSize);
    DeliveryLocationDTO getDeliveryLocation(Long userId);
    DeliveryLocationDTO updateDeliveryLocation(Long userId, DeliveryLocationDTO dto);
}
