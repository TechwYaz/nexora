package com.eraasoft.revision.service;

import com.eraasoft.revision.model.dto.SessionDTO;
import com.eraasoft.revision.model.dto.UserDTO;

import java.util.List;
import java.util.Map;

public interface AuthService {
    Map<String, Object> login(String email, String password, boolean rememberMe);
    Map<String, Object> register(UserDTO userDTO, String password);
    void logout(String token);
    void forgotPassword(String email);
    List<SessionDTO> getSessions(Long userId);
    void revokeSession(Long userId, Long sessionId);
    void logoutOtherSessions(Long userId, Long currentSessionId);
}
