package com.eraasoft.revision.controller;

import com.eraasoft.revision.config.SecurityUtils;
import com.eraasoft.revision.model.dto.DeliveryOptionDTO;
import com.eraasoft.revision.model.dto.OrderDTO;
import com.eraasoft.revision.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class CheckoutOrderController {

    private final OrderService orderService;
    private final SecurityUtils securityUtils;

    @GetMapping("/checkout/delivery-options")
    public ResponseEntity<List<DeliveryOptionDTO>> getDeliveryOptions(@RequestParam(required = false) Long addressId) {
        return ResponseEntity.ok(orderService.getDeliveryOptions(addressId));
    }

    @PostMapping("/checkout/payment-intent")
    public ResponseEntity<Map<String, Object>> createPaymentIntent(
            HttpServletRequest request,
            @RequestBody(required = false) Map<String, Object> body) {
        return ResponseEntity.ok(orderService.createPaymentIntent(securityUtils.getCurrentUserId(request), body != null ? body : Map.of()));
    }

    @PostMapping("/orders")
    public ResponseEntity<OrderDTO> createOrder(
            HttpServletRequest request,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(orderService.createOrder(securityUtils.getCurrentUserId(request), body));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<OrderDTO> getOrderById(HttpServletRequest request, @PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(securityUtils.getCurrentUserId(request), id));
    }
}
