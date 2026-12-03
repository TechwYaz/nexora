package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.mapper.SessionMapper;
import com.eraasoft.revision.mapper.UserMapper;
import com.eraasoft.revision.model.*;
import com.eraasoft.revision.model.dto.AccountDTO;
import com.eraasoft.revision.model.dto.SessionDTO;
import com.eraasoft.revision.model.dto.UserDTO;
import com.eraasoft.revision.repo.PasswordResetTokenRepo;
import com.eraasoft.revision.repo.SessionRepo;
import com.eraasoft.revision.repo.UserRepo;
import com.eraasoft.revision.service.AuthService;
import com.eraasoft.revision.service.token.TokenHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepo userRepo;
    private final SessionRepo sessionRepo;
    private final PasswordResetTokenRepo passwordResetTokenRepo;
    private final UserMapper userMapper;
    private final SessionMapper sessionMapper;
    private final TokenHandler tokenHandler;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public Map<String, Object> login(String email, String password, boolean rememberMe) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (user.getPasswordHash() != null && !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        AccountDTO accountDTO = new AccountDTO();
        accountDTO.setUserName(user.getEmail());
        accountDTO.setRoles(Collections.emptyList());
        String accessToken = tokenHandler.createToken(accountDTO);
        String refreshToken = UUID.randomUUID().toString();

        Session session = new Session();
        session.setUser(user);
        session.setDeviceName("Web");
        session.setBrowser("Browser");
        session.setLastActiveAt(LocalDateTime.now());
        session.setIsRevoked(false);
        sessionRepo.save(session);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("accessToken", accessToken);
        response.put("refreshToken", refreshToken);
        response.put("user", userMapper.toUserDTO(user));
        return response;
    }

    @Override
    @Transactional
    public Map<String, Object> register(UserDTO userDTO, String password) {
        if (userRepo.findByEmail(userDTO.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        User user = userMapper.toUser(userDTO);
        user.setPasswordHash(passwordEncoder.encode(password));
        if (user.getRole() == null) {
            user.setRole(UserRole.CUSTOMER);
        }
        if (user.getMembership() == null) {
            user.setMembership(Membership.FREE);
        }
        user.setEmailVerified(false);
        user.setPhoneVerified(false);
        user = userRepo.save(user);

        AccountDTO accountDTO = new AccountDTO();
        accountDTO.setUserName(user.getEmail());
        accountDTO.setRoles(Collections.emptyList());
        String accessToken = tokenHandler.createToken(accountDTO);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("accessToken", accessToken);
        response.put("refreshToken", UUID.randomUUID().toString());
        response.put("user", userMapper.toUserDTO(user));
        return response;
    }

    @Override
    public void logout(String token) {
        // Stateless JWT logout; client discards token
    }

    @Override
    @Transactional
    public void forgotPassword(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setTokenHash(UUID.randomUUID().toString());
        resetToken.setExpiresAt(LocalDateTime.now().plusHours(1));
        passwordResetTokenRepo.save(resetToken);
    }

    @Override
    public List<SessionDTO> getSessions(Long userId) {
        return sessionRepo.findAll().stream()
                .filter(s -> s.getUser() != null && s.getUser().getId().equals(userId))
                .filter(s -> !Boolean.TRUE.equals(s.getIsRevoked()))
                .map(sessionMapper::toSessionDTO)
                .toList();
    }

    @Override
    @Transactional
    public void revokeSession(Long userId, Long sessionId) {
        Session session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        if (session.getUser() == null || !session.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        sessionRepo.delete(session);
    }

    @Override
    @Transactional
    public void logoutOtherSessions(Long userId, Long currentSessionId) {
        List<Session> others = sessionRepo.findAll().stream()
                .filter(s -> s.getUser() != null && s.getUser().getId().equals(userId))
                .filter(s -> currentSessionId == null || !s.getId().equals(currentSessionId))
                .toList();
        sessionRepo.deleteAll(others);
    }
}
