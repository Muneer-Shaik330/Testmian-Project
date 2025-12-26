package com.testmian.quiz_app.config;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

       
        String path = request.getRequestURI();
        
        // Skip authentication for public endpoints using startsWith pattern matching
        // Allow all /auth endpoints for service-to-service communication
        if (path.startsWith("/auth/")) {
            filterChain.doFilter(request, response);
            return;
        }
        
        if (path.startsWith("/auth/validate-magic-link") ||
            path.startsWith("/auth/magic-link/validate") ||
            path.startsWith("/auth/user/") ||
            path.startsWith("/auth/magic-link/activate") ||
            path.startsWith("/auth/magic-link/reset-password") ||
            path.equals("/auth/accept-invite") ||
            path.equals("/auth/login") ||
            path.equals("/auth/request-password-reset") ||
            path.equals("/auth/update-name") ||
            path.equals("/auth/generate-quiz-assignment-link") ||
            path.contains("/auth/generate-quiz-assignment-link") ||
            path.startsWith("/attempts/") && path.contains("/questions") ||
            path.equals("/super-admin/create-user") ||
                path.equals("/super-admin/admin") ||
            // INTERNAL SERVICE-TO-SERVICE ENDPOINTS (FIXED)
            path.equals("/candidates/internal-create") ||
            path.startsWith("/candidates/by-email/") ||
            path.startsWith("/candidates/") && path.endsWith("/user") ||
            path.startsWith("/api/questions/batch") ||
            path.startsWith("/api/questions/check-archived") ||
            path.startsWith("/api/questions/") && path.endsWith("/options") ||
            path.startsWith("/api/options/") && path.endsWith("/validate") ||
            path.startsWith("/api/users/validate") ||
            path.startsWith("/api/users/") && path.endsWith("/basic") ||
            path.startsWith("/api/users/") && path.endsWith("/email") ||
            path.startsWith("/api/users/") && path.endsWith("/active") ||
            path.startsWith("/api/users/") && path.endsWith("/role") ||
            path.startsWith("/api/users/validate-batch") ||
            // ANALYTICS DASHBOARD ENDPOINTS (FIXED)
            path.equals("/api/users/count") ||
            path.equals("/api/questions/count")) {
            filterChain.doFilter(request, response);
            return;
        }
        
        String authHeader = request.getHeader("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
       
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Missing or invalid Authorization header");
            return;
        }

        String token = authHeader.substring(7);
        try {
            String email = jwtUtil.extractEmail(token);
            String role = jwtUtil.extractRole(token);

            List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(role));
            
            UsernamePasswordAuthenticationToken auth =
                    new UsernamePasswordAuthenticationToken(email, null, authorities);

            SecurityContextHolder.getContext().setAuthentication(auth);

        } catch (ExpiredJwtException e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Token expired. Please log in again.");
            return;
        
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Invalid or expired token");
            return;
        }


        filterChain.doFilter(request, response);
    }
}
