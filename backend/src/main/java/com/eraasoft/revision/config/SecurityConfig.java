package com.eraasoft.revision.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity) throws Exception {
        httpSecurity.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        httpSecurity.csrf(csrf -> csrf.disable());
        httpSecurity.authorizeHttpRequests(api -> api
                .requestMatchers(
                        "/acc/v1/**",
                        "/auth/**",
                        "/home",
                        "/search",
                        "/delivery-location",
                        "/categories",
                        "/products/**",
                        "/grocery/**",
                        "/restaurants/**"
                ).permitAll()
                .anyRequest().permitAll()
        );
        httpSecurity.httpBasic(Customizer.withDefaults());
        return httpSecurity.build();
    }
}
