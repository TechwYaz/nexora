package com.eraasoft.revision.controller;

import com.eraasoft.revision.config.SecurityUtils;
import com.eraasoft.revision.model.dto.*;
import com.eraasoft.revision.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users/me")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final SecurityUtils securityUtils;

    @GetMapping
    public ResponseEntity<UserDTO> getProfile(HttpServletRequest request) {
        return ResponseEntity.ok(userService.getProfile(securityUtils.getCurrentUserId(request)));
    }

    @PatchMapping
    public ResponseEntity<UserDTO> updateProfile(HttpServletRequest request, @RequestBody UserDTO dto) {
        return ResponseEntity.ok(userService.updateProfile(securityUtils.getCurrentUserId(request), dto));
    }

    @PostMapping("/photo")
    public ResponseEntity<UserDTO> uploadPhoto(HttpServletRequest request, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(userService.uploadPhoto(securityUtils.getCurrentUserId(request), body.get("avatarUrl")));
    }

    @DeleteMapping("/photo")
    public ResponseEntity<Void> deletePhoto(HttpServletRequest request) {
        userService.deletePhoto(securityUtils.getCurrentUserId(request));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/password")
    public ResponseEntity<Void> changePassword(HttpServletRequest request, @RequestBody Map<String, String> body) {
        userService.changePassword(
                securityUtils.getCurrentUserId(request),
                body.get("currentPassword"),
                body.get("newPassword"),
                body.get("confirmPassword")
        );
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/preferences")
    public ResponseEntity<UserPreferenceDTO> getPreferences(HttpServletRequest request) {
        return ResponseEntity.ok(userService.getPreferences(securityUtils.getCurrentUserId(request)));
    }

    @PutMapping("/preferences")
    public ResponseEntity<UserPreferenceDTO> updatePreferences(HttpServletRequest request, @RequestBody UserPreferenceDTO dto) {
        return ResponseEntity.ok(userService.updatePreferences(securityUtils.getCurrentUserId(request), dto));
    }

    @GetMapping("/notification-destinations")
    public ResponseEntity<NotificationPreferenceDTO> getNotificationPreferences(HttpServletRequest request) {
        return ResponseEntity.ok(userService.getNotificationPreferences(securityUtils.getCurrentUserId(request)));
    }

    @PutMapping("/notification-destinations")
    public ResponseEntity<NotificationPreferenceDTO> updateNotificationPreferences(HttpServletRequest request, @RequestBody NotificationPreferenceDTO dto) {
        return ResponseEntity.ok(userService.updateNotificationPreferences(securityUtils.getCurrentUserId(request), dto));
    }

    @GetMapping("/addresses")
    public ResponseEntity<List<AddressDTO>> getAddresses(HttpServletRequest request) {
        return ResponseEntity.ok(userService.getAddresses(securityUtils.getCurrentUserId(request)));
    }

    @PostMapping("/addresses")
    public ResponseEntity<AddressDTO> addAddress(HttpServletRequest request, @RequestBody AddressDTO dto) {
        return ResponseEntity.ok(userService.addAddress(securityUtils.getCurrentUserId(request), dto));
    }

    @PutMapping("/addresses/{id}")
    public ResponseEntity<AddressDTO> updateAddress(HttpServletRequest request, @PathVariable Long id, @RequestBody AddressDTO dto) {
        return ResponseEntity.ok(userService.updateAddress(securityUtils.getCurrentUserId(request), id, dto));
    }

    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<Void> deleteAddress(HttpServletRequest request, @PathVariable Long id) {
        userService.deleteAddress(securityUtils.getCurrentUserId(request), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/addresses/{id}/default")
    public ResponseEntity<AddressDTO> setDefaultAddress(HttpServletRequest request, @PathVariable Long id) {
        return ResponseEntity.ok(userService.setDefaultAddress(securityUtils.getCurrentUserId(request), id));
    }
}
