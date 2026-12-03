package com.eraasoft.revision.config;

import com.eraasoft.revision.model.User;
import com.eraasoft.revision.repo.UserRepo;
import com.eraasoft.revision.service.token.TokenHandler;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityUtils {

    private final UserRepo userRepo;
    private final TokenHandler tokenHandler;

    public Long getCurrentUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            String email = tokenHandler.getSubject(token);
            if (email != null) {
                return userRepo.findByEmail(email)
                        .map(User::getId)
                        .orElseThrow(() -> new RuntimeException("User not found"));
            }
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !"anonymousUser".equals(auth.getName())) {
            return userRepo.findByEmail(auth.getName())
                    .map(User::getId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
        }
        throw new RuntimeException("Unauthorized");
    }
}
