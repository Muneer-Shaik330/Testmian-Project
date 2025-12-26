package com.example.quiz.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final MagicLinkAuthenticationFilter magicLinkAuthenticationFilter;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(MagicLinkAuthenticationFilter magicLinkAuthenticationFilter, JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.magicLinkAuthenticationFilter = magicLinkAuthenticationFilter;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:5174", "http://localhost:3000"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            // Public endpoints
            .requestMatchers("/auth/**").permitAll()
            .requestMatchers("/api/quizzes/assignments/my").permitAll()
            .requestMatchers("/api/candidate/assignments").permitAll()
            .requestMatchers("/super-admin/**").permitAll()  // Allow super admin endpoints
            
            // Admin question management endpoints (authenticated admin/superadmin users)
            .requestMatchers("/api/admin/questions/**").authenticated()
            
            // Internal Service-to-Service Communication endpoints (no auth required) - MUST come before general patterns
            .requestMatchers("/api/assignments/**").permitAll()  // Allow ALL assignment endpoints for service-to-service
            .requestMatchers("/api/questions/**").permitAll()
            .requestMatchers("/api/questions/*/options").permitAll()
            .requestMatchers("/api/options/**").permitAll()
            .requestMatchers("/api/users/**").permitAll()
            
            // Quiz endpoints - specific patterns first (more specific before general)
            .requestMatchers("/api/quizzes/*/summary").permitAll()  // CRITICAL: Allow quiz summary for analytics service
            .requestMatchers("/api/quizzes/*/stats").permitAll()   // Allow quiz stats for frontend consumption
            .requestMatchers("/api/quizzes/*/details").permitAll()  // Allow quiz details for candidates
            .requestMatchers("/api/quizzes/*/questions").permitAll()  // Allow GET quiz questions for preview (admin/candidate)
            .requestMatchers("/api/quizzes/*/archived-questions").permitAll()  // Allow checking archived questions
            .requestMatchers("/api/quizzes/count").permitAll()
            .requestMatchers("/api/quizzes").permitAll()  // Allow GET /api/quizzes for public access (must come before /api/quizzes/**)

            // Quiz management endpoints - require authentication (general pattern, specific ones handled above)
            // PUT, POST, DELETE operations require authentication
            .requestMatchers("/api/quizzes/**").authenticated()
            
            // Health and management endpoints
            .requestMatchers("/actuator/**").permitAll()
            .requestMatchers("/eureka/**").permitAll()
            .anyRequest().authenticated()
        )
        .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
        .addFilterBefore(magicLinkAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
