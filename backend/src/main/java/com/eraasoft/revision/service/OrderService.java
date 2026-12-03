package com.eraasoft.revision.service;

import com.eraasoft.revision.model.dto.DeliveryOptionDTO;
import com.eraasoft.revision.model.dto.OrderDTO;

import java.util.List;
import java.util.Map;

public interface OrderService {
    List<DeliveryOptionDTO> getDeliveryOptions(Long addressId);
    Map<String, Object> createPaymentIntent(Long userId, Map<String, Object> request);
    OrderDTO createOrder(Long userId, Map<String, Object> request);
    OrderDTO getOrderById(Long userId, Long orderId);
}
