package com.nothisetu.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

/**
 * Pre-Deployment Security Hardening Filter:
 * 1. Adds standard production HTTP security headers on every response.
 * 2. Resolves HttpOnly NS_SESSION cookie against the authoritative sessions table.
 * 3. In production mode (allow-demo-header-auth=false), strips untrusted raw X-Citizen-Id / X-Officer-Id headers.
 */
@Component
public class SessionCookieSecurityFilter extends OncePerRequestFilter {

    public static final String SESSION_COOKIE_NAME = "NS_SESSION";

    private final JdbcTemplate jdbc;

    @Value("${nothisetu.security.allow-demo-header-auth:true}")
    private boolean allowDemoHeaderAuth;

    public SessionCookieSecurityFilter(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("X-Frame-Options", "DENY");
        response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
        response.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

        String cookieToken = extractSessionCookie(request);
        String resolvedPrincipal = null;
        String resolvedRole = null;

        if (cookieToken != null && !cookieToken.isBlank()) {
            List<Map<String, Object>> rows = jdbc.queryForList(
                    "SELECT principal_id, role FROM sessions WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP",
                    sha256(cookieToken)
            );
            if (!rows.isEmpty()) {
                resolvedPrincipal = (String) rows.get(0).get("principal_id");
                resolvedRole = (String) rows.get(0).get("role");
            }
        }

        if (resolvedPrincipal != null || !allowDemoHeaderAuth) {
            final String principal = resolvedPrincipal;
            final String role = resolvedRole;
            HttpServletRequestWrapper wrapped = new HttpServletRequestWrapper(request) {
                @Override
                public String getHeader(String name) {
                    if ("X-Citizen-Id".equalsIgnoreCase(name)) {
                        if ("citizen".equals(role)) return principal;
                        return allowDemoHeaderAuth ? super.getHeader(name) : null;
                    }
                    if ("X-Officer-Id".equalsIgnoreCase(name)) {
                        if ("officer".equals(role)) return principal;
                        return allowDemoHeaderAuth ? super.getHeader(name) : null;
                    }
                    return super.getHeader(name);
                }

                @Override
                public Enumeration<String> getHeaders(String name) {
                    if ("X-Citizen-Id".equalsIgnoreCase(name) || "X-Officer-Id".equalsIgnoreCase(name)) {
                        String val = getHeader(name);
                        return val != null ? Collections.enumeration(List.of(val)) : Collections.emptyEnumeration();
                    }
                    return super.getHeaders(name);
                }

                @Override
                public Enumeration<String> getHeaderNames() {
                    Set<String> names = new LinkedHashSet<>(Collections.list(super.getHeaderNames()));
                    if ("citizen".equals(role) && principal != null) names.add("X-Citizen-Id");
                    if ("officer".equals(role) && principal != null) names.add("X-Officer-Id");
                    return Collections.enumeration(names);
                }
            };
            filterChain.doFilter(wrapped, response);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private String extractSessionCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie c : cookies) {
            if (SESSION_COOKIE_NAME.equals(c.getName())) {
                return c.getValue();
            }
        }
        return null;
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] bytes = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
