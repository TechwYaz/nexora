package com.eraasoft.revision.controller;

import com.eraasoft.revision.config.SecurityUtils;
import com.eraasoft.revision.model.dto.DeliveryLocationDTO;
import com.eraasoft.revision.model.dto.PagedResponse;
import com.eraasoft.revision.model.dto.ProductDTO;
import com.eraasoft.revision.service.HomeService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class HomeController {

    private final HomeService homeService;
    private final SecurityUtils securityUtils;

    @GetMapping("/home")
    public ResponseEntity<Map<String, Object>> getHome() {
        return ResponseEntity.ok(homeService.getHomeData());
    }

    @GetMapping("/search")
    public ResponseEntity<PagedResponse<ProductDTO>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return ResponseEntity.ok(homeService.search(q, category, page, pageSize));
    }

    @GetMapping("/delivery-location")
    public ResponseEntity<DeliveryLocationDTO> getDeliveryLocation(HttpServletRequest request) {
        Long userId = null;
        try {
            userId = securityUtils.getCurrentUserId(request);
        } catch (Exception ignored) {
        }
        return ResponseEntity.ok(homeService.getDeliveryLocation(userId));
    }

    @PutMapping("/users/me/delivery-location")
    public ResponseEntity<DeliveryLocationDTO> updateDeliveryLocation(
            HttpServletRequest request,
            @RequestBody DeliveryLocationDTO dto) {
        return ResponseEntity.ok(homeService.updateDeliveryLocation(securityUtils.getCurrentUserId(request), dto));
    }
}
