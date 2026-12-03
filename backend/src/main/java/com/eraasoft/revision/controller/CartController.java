package com.eraasoft.revision.controller;

import com.eraasoft.revision.config.SecurityUtils;
import com.eraasoft.revision.model.dto.CartDTO;
import com.eraasoft.revision.model.dto.CartItemDTO;
import com.eraasoft.revision.service.CartService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final SecurityUtils securityUtils;

    @GetMapping
    public ResponseEntity<CartDTO> getCart(HttpServletRequest request) {
        return ResponseEntity.ok(cartService.getCart(securityUtils.getCurrentUserId(request)));
    }

    @PostMapping("/items")
    public ResponseEntity<CartDTO> addItem(HttpServletRequest request, @RequestBody CartItemDTO itemDTO) {
        return ResponseEntity.ok(cartService.addItem(securityUtils.getCurrentUserId(request), itemDTO));
    }

    @PatchMapping("/items/{id}")
    public ResponseEntity<CartDTO> updateItemQuantity(
            HttpServletRequest request,
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {
        int quantity = body.getOrDefault("quantity", 1);
        return ResponseEntity.ok(cartService.updateItemQuantity(securityUtils.getCurrentUserId(request), id, quantity));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<CartDTO> removeItem(HttpServletRequest request, @PathVariable Long id) {
        return ResponseEntity.ok(cartService.removeItem(securityUtils.getCurrentUserId(request), id));
    }
}
