package com.example.quiz.config;

import com.example.quiz.entity.MagicLink;
import com.example.quiz.repository.MagicLinkRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class MagicLinkAuthenticationFilter extends OncePerRequestFilter {
	 private static final Logger log = LoggerFactory.getLogger(MagicLinkAuthenticationFilter.class);
    private final MagicLinkRepository magicLinkRepository;
    private final RestTemplate restTemplate;
    
    public MagicLinkAuthenticationFilter(MagicLinkRepository magicLinkRepository, RestTemplate restTemplate) {
        this.magicLinkRepository = magicLinkRepository;
        this.restTemplate = restTemplate;
    }
  
    @Value("${app.services.auth-url:http://localhost:8081}")
    private String authServiceUrl;

    /**
     * Get user details from auth service
     */
    private Map<String, Object> getUserDetailsFromAuthService(Long userId) {
        try {
            String url = authServiceUrl + "/auth/user/" + userId;
            Map<String, Object> userDetails = restTemplate.getForObject(url, Map.class);
            return userDetails;
        } catch (Exception e) {
            log.warn("Failed to fetch user details for userId {}: {}", userId, e.getMessage());
            return null;
        }
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String tokenHash = request.getHeader("Magic-Token");

        if (tokenHash != null && !tokenHash.isEmpty()) {
            Optional<MagicLink> optionalLink = magicLinkRepository.findByTokenHash(tokenHash);

            if (optionalLink.isPresent()) {
                MagicLink magicLink = optionalLink.get();

                // Check if link is not used and not expired
                if (!Boolean.TRUE.equals(magicLink.getUsed()) && magicLink.getExpiresAt().isAfter(LocalDateTime.now())) {
                    // For quiz assignment magic links, candidateId is the user identifier
                    if (magicLink.getCandidateId() != null) {
                        // Fetch user details from auth service using candidateId
                        Map<String, Object> userDetails = getUserDetailsFromAuthService(magicLink.getCandidateId());
                        
                        if (userDetails != null) {
                            String email = (String) userDetails.get("email");
                            String roleName = (String) userDetails.get("roleName");
                            String role = "ROLE_" + (roleName != null ? roleName.toUpperCase() : "USER");

                            UsernamePasswordAuthenticationToken auth =
                                    new UsernamePasswordAuthenticationToken(
                                            email,
                                            null,
                                            List.of(new SimpleGrantedAuthority(role))
                                    );

                            SecurityContextHolder.getContext().setAuthentication(auth);
                        }
                    }
                }
            }
        }

        filterChain.doFilter(request, response);
    }

    // Skip filter for public endpoints
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        // Skip public endpoints - they don't require magic link authentication
        return path.startsWith("/auth/") ||
               path.startsWith("/api/assignments/") ||
               path.startsWith("/api/questions/") ||
               path.startsWith("/api/options/") ||
               path.startsWith("/api/users/") ||
               path.startsWith("/api/quizzes") ||
               path.startsWith("/actuator/") ||
               path.startsWith("/eureka/");
    }
}
