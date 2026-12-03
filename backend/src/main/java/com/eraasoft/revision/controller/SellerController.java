package com.eraasoft.revision.controller;

import com.eraasoft.revision.config.SecurityUtils;
import com.eraasoft.revision.model.dto.*;
import com.eraasoft.revision.service.SellerService;
import com.eraasoft.revision.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/seller")
@RequiredArgsConstructor
public class SellerController {

    private final SellerService sellerService;
    private final UserService userService;
    private final SecurityUtils securityUtils;

    @GetMapping("/products")
    public ResponseEntity<List<ProductDTO>> getSellerProducts(HttpServletRequest request) {
        return ResponseEntity.ok(sellerService.getSellerProducts(securityUtils.getCurrentUserId(request)));
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDTO> createProduct(HttpServletRequest request, @RequestBody ProductDTO dto) {
        return ResponseEntity.ok(sellerService.createProduct(securityUtils.getCurrentUserId(request), dto));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDTO> updateProduct(HttpServletRequest request, @PathVariable Long id, @RequestBody ProductDTO dto) {
        return ResponseEntity.ok(sellerService.updateProduct(securityUtils.getCurrentUserId(request), id, dto));
    }

    @PostMapping("/products/{id}/discount")
    public ResponseEntity<DiscountDTO> applyDiscount(HttpServletRequest request, @PathVariable Long id, @RequestBody DiscountDTO dto) {
        return ResponseEntity.ok(sellerService.applyDiscount(securityUtils.getCurrentUserId(request), id, dto));
    }

    @DeleteMapping("/products/{id}/discount")
    public ResponseEntity<Void> removeDiscount(HttpServletRequest request, @PathVariable Long id) {
        sellerService.removeDiscount(securityUtils.getCurrentUserId(request), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/company")
    public ResponseEntity<CompanyDTO> getCompany(HttpServletRequest request) {
        return ResponseEntity.ok(sellerService.getCompany(securityUtils.getCurrentUserId(request)));
    }

    @PutMapping("/company")
    public ResponseEntity<CompanyDTO> updateCompany(HttpServletRequest request, @RequestBody CompanyDTO dto) {
        return ResponseEntity.ok(sellerService.updateCompany(securityUtils.getCurrentUserId(request), dto));
    }

    @PostMapping("/company/logo")
    public ResponseEntity<CompanyDTO> uploadCompanyLogo(HttpServletRequest request, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(sellerService.uploadCompanyLogo(securityUtils.getCurrentUserId(request), body.get("logoUrl")));
    }

    @GetMapping("/shipping-zones")
    public ResponseEntity<List<DeliveryZoneDTO>> getShippingZones(HttpServletRequest request) {
        return ResponseEntity.ok(sellerService.getShippingZones(securityUtils.getCurrentUserId(request)));
    }

    @PutMapping("/shipping-zones")
    public ResponseEntity<List<DeliveryZoneDTO>> updateShippingZones(HttpServletRequest request, @RequestBody List<DeliveryZoneDTO> zones) {
        return ResponseEntity.ok(sellerService.updateShippingZones(securityUtils.getCurrentUserId(request), zones));
    }

    @GetMapping("/notifications")
    public ResponseEntity<NotificationPreferenceDTO> getSellerNotifications(HttpServletRequest request) {
        return ResponseEntity.ok(sellerService.getSellerNotifications(securityUtils.getCurrentUserId(request)));
    }

    @PutMapping("/notifications")
    public ResponseEntity<NotificationPreferenceDTO> updateSellerNotifications(HttpServletRequest request, @RequestBody NotificationPreferenceDTO dto) {
        return ResponseEntity.ok(sellerService.updateSellerNotifications(securityUtils.getCurrentUserId(request), dto));
    }

    @PutMapping("/password")
    public ResponseEntity<Void> updateSellerPassword(HttpServletRequest request, @RequestBody Map<String, String> body) {
        userService.changePassword(
                securityUtils.getCurrentUserId(request),
                body.get("currentPassword"),
                body.get("newPassword"),
                body.get("confirmPassword")
        );
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<Map<String, Object>> getDashboardSummary(HttpServletRequest request) {
        return ResponseEntity.ok(sellerService.getDashboardSummary(securityUtils.getCurrentUserId(request)));
    }
}
