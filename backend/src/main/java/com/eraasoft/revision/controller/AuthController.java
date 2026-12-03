package com.eraasoft.revision.controller;

import com.eraasoft.revision.config.SecurityUtils;
import com.eraasoft.revision.model.dto.SessionDTO;
import com.eraasoft.revision.model.dto.UserDTO;
import com.eraasoft.revision.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final SecurityUtils securityUtils;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, Object> body) {
        String email = (String) body.get("email");
        String password = (String) body.get("password");
        boolean rememberMe = Boolean.TRUE.equals(body.get("rememberMe"));
        return ResponseEntity.ok(authService.login(email, password, rememberMe));
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        UserDTO userDTO = new UserDTO();
        userDTO.setFirstName((String) body.get("firstName"));
        userDTO.setLastName((String) body.get("lastName"));
        userDTO.setEmail((String) body.get("email"));
        userDTO.setMobile((String) body.get("mobile"));
        String password = (String) body.get("password");
        return ResponseEntity.ok(authService.register(userDTO, password));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        authService.logout(authHeader);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        authService.forgotPassword(body.get("email"));
        return ResponseEntity.ok(Map.of("message", "Password reset instructions sent"));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<SessionDTO>> getSessions(HttpServletRequest request) {
        return ResponseEntity.ok(authService.getSessions(securityUtils.getCurrentUserId(request)));
    }

    @DeleteMapping("/sessions/{id}")
    public ResponseEntity<Void> revokeSession(HttpServletRequest request, @PathVariable Long id) {
        authService.revokeSession(securityUtils.getCurrentUserId(request), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/sessions/logout-others")
    public ResponseEntity<Void> logoutOthers(HttpServletRequest request, @RequestParam(required = false) Long currentSessionId) {
        authService.logoutOtherSessions(securityUtils.getCurrentUserId(request), currentSessionId);
        return ResponseEntity.noContent().build();
    }
}
