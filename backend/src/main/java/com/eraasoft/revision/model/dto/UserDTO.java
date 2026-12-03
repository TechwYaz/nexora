package com.eraasoft.revision.model.dto;

import com.eraasoft.revision.model.Membership;
import com.eraasoft.revision.model.UserRole;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserDTO {

    private Long id;
    private String email;
    private String password;
    private String firstName;
    private String lastName;
    private String mobile;
    private String avatarUrl;
    private UserRole role;
    private Membership membership;
    private Boolean emailVerified;
    private Boolean phoneVerified;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<UserPreferenceDTO> preferences;
    private NotificationPreferenceDTO notificationPreference;
    private List<AddressDTO> addresses;
}
