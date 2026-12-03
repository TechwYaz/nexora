package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.DeliveryOptionMapper;
import com.eraasoft.revision.mapper.OrderMapper;
import com.eraasoft.revision.model.*;
import com.eraasoft.revision.model.dto.DeliveryOptionDTO;
import com.eraasoft.revision.model.dto.OrderDTO;
import com.eraasoft.revision.repo.*;
import com.eraasoft.revision.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final DeliveryOptionRepo deliveryOptionRepo;
    private final OrderRepo orderRepo;
    private final CartRepo cartRepo;
    private final AddressRepo addressRepo;
    private final UserRepo userRepo;
    private final PaymentRepo paymentRepo;
    private final DeliveryOptionMapper deliveryOptionMapper;
    private final OrderMapper orderMapper;

    @Override
    public List<DeliveryOptionDTO> getDeliveryOptions(Long addressId) {
        return deliveryOptionRepo.findAll().stream()
                .map(deliveryOptionMapper::toDeliveryOptionDTO)
                .toList();
    }

    @Override
    public Map<String, Object> createPaymentIntent(Long userId, Map<String, Object> request) {
        Map<String, Object> intent = new LinkedHashMap<>();
        intent.put("paymentToken", "tok_" + UUID.randomUUID().toString().replace("-", ""));
        intent.put("status", "requires_confirmation");
        return intent;
    }

    @Override
    @Transactional
    public OrderDTO createOrder(Long userId, Map<String, Object> request) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Cart cart = cartRepo.findAll().stream()
                .filter(c -> c.getUser() != null && c.getUser().getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cart is empty"));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();
        order.setUser(user);
        order.setOrderNumber("NX-" + System.currentTimeMillis());
        order.setStatus(OrderStatus.PENDING);
        order.setCurrency("EGP");
        order.setCreatedAt(java.time.LocalDateTime.now());
        order.setUpdatedAt(java.time.LocalDateTime.now());

        if (request.get("addressId") != null) {
            Long addressId = Long.valueOf(request.get("addressId").toString());
            addressRepo.findById(addressId).ifPresent(order::setAddress);
        }

        java.math.BigDecimal deliveryFee = java.math.BigDecimal.ZERO;
        if (request.get("deliveryOptionId") != null) {
            Long deliveryOptionId = Long.valueOf(request.get("deliveryOptionId").toString());
            DeliveryOption option = deliveryOptionRepo.findById(deliveryOptionId).orElse(null);
            if (option != null) {
                order.setDeliveryOption(option);
                deliveryFee = option.getFee() != null ? option.getFee() : java.math.BigDecimal.ZERO;
            }
        }

        java.math.BigDecimal subtotal = java.math.BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem ci : cart.getItems()) {
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(ci.getProduct());
            oi.setNameSnapshot(ci.getProduct() != null ? ci.getProduct().getName() : null);
            oi.setQuantity(ci.getQuantity());
            java.math.BigDecimal unitPrice = ci.getProduct() != null && ci.getProduct().getPrice() != null
                    ? ci.getProduct().getPrice() : java.math.BigDecimal.ZERO;
            oi.setUnitPrice(unitPrice);
            oi.setLineTotal(unitPrice.multiply(java.math.BigDecimal.valueOf(ci.getQuantity())));
            subtotal = subtotal.add(oi.getLineTotal());
            orderItems.add(oi);
        }

        order.setItems(orderItems);
        order.setSubtotal(subtotal);
        order.setDeliveryFee(deliveryFee);
        order.setTax(java.math.BigDecimal.ZERO);
        order.setTotal(subtotal.add(deliveryFee));

        Order savedOrder = orderRepo.save(order);

        if (request.get("paymentMethod") != null) {
            Payment payment = new Payment();
            payment.setOrder(savedOrder);
            payment.setMethod(PaymentMethod.valueOf(request.get("paymentMethod").toString().toUpperCase()));
            payment.setStatus(PaymentStatus.PENDING);
            payment.setAmount(savedOrder.getTotal());
            if (request.get("paymentToken") != null) {
                payment.setProviderRef(request.get("paymentToken").toString());
            }
            paymentRepo.save(payment);
        }

        cart.getItems().clear();
        cartRepo.save(cart);

        return orderMapper.toOrderDTO(savedOrder);
    }

    @Override
    public OrderDTO getOrderById(Long userId, Long orderId) {
        Order order = orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
        return orderMapper.toOrderDTO(order);
    }
}
