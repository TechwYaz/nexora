package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.CartMapper;
import com.eraasoft.revision.model.Cart;
import com.eraasoft.revision.model.CartItem;
import com.eraasoft.revision.model.Product;
import com.eraasoft.revision.model.User;
import com.eraasoft.revision.model.dto.CartDTO;
import com.eraasoft.revision.model.dto.CartItemDTO;
import com.eraasoft.revision.repo.CartItemRepo;
import com.eraasoft.revision.repo.CartRepo;
import com.eraasoft.revision.repo.ProductRepo;
import com.eraasoft.revision.repo.UserRepo;
import com.eraasoft.revision.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepo cartRepo;
    private final CartItemRepo cartItemRepo;
    private final ProductRepo productRepo;
    private final UserRepo userRepo;
    private final CartMapper cartMapper;

    private Cart getOrCreateCart(Long userId) {
        return cartRepo.findAll().stream()
                .filter(c -> c.getUser() != null && c.getUser().getId().equals(userId))
                .findFirst()
                .orElseGet(() -> {
                    User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
                    Cart cart = new Cart();
                    cart.setUser(user);
                    cart.setItems(new ArrayList<>());
                    return cartRepo.save(cart);
                });
    }

    @Override
    public CartDTO getCart(Long userId) {
        return cartMapper.toCartDTO(getOrCreateCart(userId));
    }

    @Override
    @Transactional
    public CartDTO addItem(Long userId, CartItemDTO itemDTO) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepo.findById(itemDTO.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        int qty = itemDTO.getQuantity() != null && itemDTO.getQuantity() > 0 ? itemDTO.getQuantity() : 1;

        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProduct() != null && i.getProduct().getId().equals(product.getId()))
                .filter(i -> java.util.Objects.equals(i.getBundleId(), itemDTO.getBundleId()))
                .filter(i -> java.util.Objects.equals(i.getColor() != null ? i.getColor().getId() : null, itemDTO.getColorId()))
                .findFirst()
                .orElse(null);

        if (existing != null) {
            existing.setQuantity((existing.getQuantity() != null ? existing.getQuantity() : 0) + qty);
            cartItemRepo.save(existing);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setBundleId(itemDTO.getBundleId());
            item.setQuantity(qty);
            cart.getItems().add(item);
            cartItemRepo.save(item);
        }

        return cartMapper.toCartDTO(cartRepo.save(cart));
    }

    @Override
    @Transactional
    public CartDTO updateItemQuantity(Long userId, Long itemId, int quantity) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepo.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (item.getCart() == null || !item.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Cart item not found");
        }
        if (quantity < 1) {
            return removeItem(userId, itemId);
        }
        item.setQuantity(quantity);
        cartItemRepo.save(item);
        return getCart(userId);
    }

    @Override
    @Transactional
    public CartDTO removeItem(Long userId, Long itemId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().removeIf(i -> i.getId() != null && i.getId().equals(itemId));
        cartRepo.save(cart);
        return cartMapper.toCartDTO(cart);
    }
}
