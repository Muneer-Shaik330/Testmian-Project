package com.testmian.quiz_app.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
	
	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter) throws Exception {
	    http.csrf(csrf -> csrf.disable())
	        .authorizeHttpRequests(auth -> auth
	        // Internal Service-to-Service Communication endpoints (MUST BE FIRST)
	           .requestMatchers("/candidates/internal-create").permitAll()
	           .requestMatchers("/candidates/by-email/**").permitAll()
	           .requestMatchers("/candidates/{candidateId}/user").permitAll()
	           
	           .requestMatchers("/auth/**").permitAll()
	           
	           // Allow inter-service communication for candidate info
	           .requestMatchers("/candidates/**").permitAll()
	           
	           // Internal Service-to-Service Communication endpoints (no auth required)
	           .requestMatchers("/api/questions/batch").permitAll()
	           
	           // FIXED: Allow quiz questions and options for anonymous access
	           .requestMatchers("/api/questions/**").permitAll()
	          	.requestMatchers("/api/options/**").permitAll()
	           
	           // Allow inter-service communication for analytics dashboard
	           .requestMatchers("/api/users/count").permitAll()
	           .requestMatchers("/api/questions/count").permitAll()
	           
	           .requestMatchers("/super-admin/**").permitAll()
	           .anyRequest().authenticated()
	        )
	        .formLogin(form -> form.disable())
	        .httpBasic(httpBasic -> httpBasic.disable())
	        .addFilterBefore(jwtFilter, org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);

	    return http.build();
	}


    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
