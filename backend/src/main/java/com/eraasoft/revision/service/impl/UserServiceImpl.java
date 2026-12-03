package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.AddressMapper;
import com.eraasoft.revision.mapper.NotificationPreferenceMapper;
import com.eraasoft.revision.mapper.UserMapper;
import com.eraasoft.revision.mapper.UserPreferenceMapper;
import com.eraasoft.revision.model.Address;
import com.eraasoft.revision.model.NotificationPreference;
import com.eraasoft.revision.model.User;
import com.eraasoft.revision.model.UserPreference;
import com.eraasoft.revision.model.dto.*;
import com.eraasoft.revision.repo.AddressRepo;
import com.eraasoft.revision.repo.NotificationPreferenceRepo;
import com.eraasoft.revision.repo.UserPreferenceRepo;
import com.eraasoft.revision.repo.UserRepo;
import com.eraasoft.revision.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepo userRepo;
    private final UserPreferenceRepo userPreferenceRepo;
    private final NotificationPreferenceRepo notificationPreferenceRepo;
    private final AddressRepo addressRepo;
    private final UserMapper userMapper;
    private final UserPreferenceMapper userPreferenceMapper;
    private final NotificationPreferenceMapper notificationPreferenceMapper;
    private final AddressMapper addressMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDTO getProfile(Long userId) {
        return userMapper.toUserDTO(userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found")));
    }

    @Override
    @Transactional
    public UserDTO updateProfile(Long userId, UserDTO dto) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        if (dto.getFirstName() != null) user.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) user.setLastName(dto.getLastName());
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) user.setEmail(dto.getEmail());
        if (dto.getMobile() != null) user.setMobile(dto.getMobile());
        return userMapper.toUserDTO(userRepo.save(user));
    }

    @Override
    @Transactional
    public UserDTO uploadPhoto(Long userId, String avatarUrl) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setAvatarUrl(avatarUrl);
        return userMapper.toUserDTO(userRepo.save(user));
    }

    @Override
    @Transactional
    public void deletePhoto(Long userId) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setAvatarUrl(null);
        userRepo.save(user);
    }

    @Override
    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword, String confirmPassword) {
        if (!newPassword.equals(confirmPassword)) {
            throw new RuntimeException("New password and confirmation do not match");
        }
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getPasswordHash() != null && !passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new RuntimeException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepo.save(user);
    }

    @Override
    public UserPreferenceDTO getPreferences(Long userId) {
        return userPreferenceRepo.findAll().stream()
                .filter(p -> p.getUser() != null && p.getUser().getId().equals(userId))
                .findFirst()
                .map(userPreferenceMapper::toUserPreferenceDTO)
                .orElse(new UserPreferenceDTO());
    }

    @Override
    @Transactional
    public UserPreferenceDTO updatePreferences(Long userId, UserPreferenceDTO dto) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        UserPreference pref = userPreferenceRepo.findAll().stream()
                .filter(p -> p.getUser() != null && p.getUser().getId().equals(userId))
                .findFirst()
                .orElse(new UserPreference());
        pref.setUser(user);
        pref.setKey(dto.getKey());
        pref.setEnabled(dto.getEnabled());
        return userPreferenceMapper.toUserPreferenceDTO(userPreferenceRepo.save(pref));
    }

    @Override
    public NotificationPreferenceDTO getNotificationPreferences(Long userId) {
        return notificationPreferenceRepo.findAll().stream()
                .filter(n -> n.getUser() != null && n.getUser().getId().equals(userId))
                .findFirst()
                .map(notificationPreferenceMapper::toNotificationPreferenceDTO)
                .orElse(new NotificationPreferenceDTO());
    }

    @Override
    @Transactional
    public NotificationPreferenceDTO updateNotificationPreferences(Long userId, NotificationPreferenceDTO dto) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        NotificationPreference pref = notificationPreferenceRepo.findAll().stream()
                .filter(n -> n.getUser() != null && n.getUser().getId().equals(userId))
                .findFirst()
                .orElse(new NotificationPreference());
        pref.setUser(user);
        pref.setEmail(dto.getEmail());
        pref.setSms(dto.getSms());
        pref.setPush(dto.getPush());
        return notificationPreferenceMapper.toNotificationPreferenceDTO(notificationPreferenceRepo.save(pref));
    }

    @Override
    public List<AddressDTO> getAddresses(Long userId) {
        return addressRepo.findAll().stream()
                .filter(a -> a.getUser() != null && a.getUser().getId().equals(userId))
                .map(addressMapper::toAddressDTO)
                .toList();
    }

    @Override
    @Transactional
    public AddressDTO addAddress(Long userId, AddressDTO dto) {
        User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Address address = addressMapper.toAddress(dto);
        address.setUser(user);
        return addressMapper.toAddressDTO(addressRepo.save(address));
    }

    @Override
    @Transactional
    public AddressDTO updateAddress(Long userId, Long addressId, AddressDTO dto) {
        Address address = addressRepo.findById(addressId).orElseThrow(() -> new RuntimeException("Address not found"));
        if (dto.getLabel() != null) address.setLabel(dto.getLabel());
        if (dto.getRecipient() != null) address.setRecipient(dto.getRecipient());
        if (dto.getAddressLine1() != null) address.setAddressLine1(dto.getAddressLine1());
        if (dto.getAddressLine2() != null) address.setAddressLine2(dto.getAddressLine2());
        if (dto.getCity() != null) address.setCity(dto.getCity());
        if (dto.getRegion() != null) address.setRegion(dto.getRegion());
        if (dto.getPostalCode() != null) address.setPostalCode(dto.getPostalCode());
        if (dto.getCountry() != null) address.setCountry(dto.getCountry());
        if (dto.getInstructions() != null) address.setInstructions(dto.getInstructions());
        return addressMapper.toAddressDTO(addressRepo.save(address));
    }

    @Override
    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        addressRepo.deleteById(addressId);
    }

    @Override
    @Transactional
    public AddressDTO setDefaultAddress(Long userId, Long addressId) {
        List<Address> userAddresses = addressRepo.findAll().stream()
                .filter(a -> a.getUser() != null && a.getUser().getId().equals(userId))
                .toList();
        Address target = null;
        for (Address addr : userAddresses) {
            boolean isTarget = addr.getId().equals(addressId);
            addr.setIsDefault(isTarget);
            if (isTarget) target = addr;
        }
        addressRepo.saveAll(userAddresses);
        if (target == null) throw new RuntimeException("Address not found");
        return addressMapper.toAddressDTO(target);
    }
}
