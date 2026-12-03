package com.eraasoft.revision.service;

import com.eraasoft.revision.model.dto.*;

import java.util.List;

public interface UserService {
    UserDTO getProfile(Long userId);
    UserDTO updateProfile(Long userId, UserDTO dto);
    UserDTO uploadPhoto(Long userId, String avatarUrl);
    void deletePhoto(Long userId);
    void changePassword(Long userId, String currentPassword, String newPassword, String confirmPassword);
    UserPreferenceDTO getPreferences(Long userId);
    UserPreferenceDTO updatePreferences(Long userId, UserPreferenceDTO dto);
    NotificationPreferenceDTO getNotificationPreferences(Long userId);
    NotificationPreferenceDTO updateNotificationPreferences(Long userId, NotificationPreferenceDTO dto);
    List<AddressDTO> getAddresses(Long userId);
    AddressDTO addAddress(Long userId, AddressDTO dto);
    AddressDTO updateAddress(Long userId, Long addressId, AddressDTO dto);
    void deleteAddress(Long userId, Long addressId);
    AddressDTO setDefaultAddress(Long userId, Long addressId);
}
