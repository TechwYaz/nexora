package com.eraasoft.revision.service;

import com.eraasoft.revision.model.dto.CartDTO;
import com.eraasoft.revision.model.dto.CartItemDTO;

public interface CartService {
    CartDTO getCart(Long userId);
    CartDTO addItem(Long userId, CartItemDTO itemDTO);
    CartDTO updateItemQuantity(Long userId, Long itemId, int quantity);
    CartDTO removeItem(Long userId, Long itemId);
}
