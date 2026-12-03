package com.eraasoft.revision.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SessionDTO {

    private Long id;
    private Long userId;
    private String deviceName;
    private String browser;
    private String ipAddress;
    private String location;
    private Boolean isRevoked;
    private LocalDateTime lastActiveAt;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
}
