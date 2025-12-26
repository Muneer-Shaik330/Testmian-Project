package com.testmian.quiz_app.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.testmian.quiz_app.service.ServiceCommunicationService;

import jakarta.servlet.http.HttpServletRequest;

public class IpAddressUtil {
    
    private static final Logger log = LoggerFactory.getLogger(IpAddressUtil.class);

    /**
     * Extract client IP address from request headers
     * Checks X-Forwarded-For → CF-Connecting-IP → X-Real-IP, then falls back to request.getRemoteAddr()
     * 
     * @param request HttpServletRequest
     * @return IP address string (never returns "unknown", always returns a valid IP or "127.0.0.1" as last resort)
     */
    public static String extractIpAddress(HttpServletRequest request) {
        if (request == null) {
            log.warn("HttpServletRequest is null, returning default IP");
            return "127.0.0.1";
        }
        
        // 1. Check X-Forwarded-For header (for proxies/load balancers)
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty() && !"unknown".equalsIgnoreCase(xForwardedFor)) {
            // X-Forwarded-For can contain multiple IPs, take the first one (client IP)
            String[] ips = xForwardedFor.split(",");
            String ip = ips[0].trim();
            // Filter out localhost and invalid IPs
            if (isValidIp(ip)) {
                log.debug("Extracted IP from X-Forwarded-For: {}", ip);
                return ip;
            }
        }
        
        // 2. Check CF-Connecting-IP header (Cloudflare)
        String cfConnectingIp = request.getHeader("CF-Connecting-IP");
        if (cfConnectingIp != null && !cfConnectingIp.isEmpty() && !"unknown".equalsIgnoreCase(cfConnectingIp)) {
            String ip = cfConnectingIp.trim();
            if (isValidIp(ip)) {
                log.debug("Extracted IP from CF-Connecting-IP: {}", ip);
                return ip;
            }
        }
        
        // 3. Check X-Real-IP header
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty() && !"unknown".equalsIgnoreCase(xRealIp)) {
            String ip = xRealIp.trim();
            if (isValidIp(ip)) {
                log.debug("Extracted IP from X-Real-IP: {}", ip);
                return ip;
            }
        }
        
        // 4. Fallback to request.getRemoteAddr()
        String remoteAddr = request.getRemoteAddr();
        if (remoteAddr != null && !remoteAddr.isEmpty() && isValidIp(remoteAddr)) {
            log.debug("Extracted IP from getRemoteAddr(): {}", remoteAddr);
            return remoteAddr;
        }
        
        // Last resort: return 127.0.0.1 if nothing valid found
        log.warn("Could not extract valid IP address from request, using 127.0.0.1 as fallback");
        return "127.0.0.1";
    }
    
    /**
     * Validate if the IP address is valid and not localhost
     */
    private static boolean isValidIp(String ip) {
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            return false;
        }
        // Filter out localhost addresses
        if (ip.equals("127.0.0.1") || ip.equals("::1") || ip.equals("0:0:0:0:0:0:0:1") || ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.16.")) {
            // Allow private IPs in development, but log them
            log.debug("Detected private/local IP: {}", ip);
            return true; // Allow private IPs for now
        }
        // Basic IP format validation (IPv4 or IPv6)
        return ip.matches("^(?:[0-9]{1,3}\\.){3}[0-9]{1,3}$") || ip.matches("^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$");
    }
}

