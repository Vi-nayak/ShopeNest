package com.shopnest.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;

import static org.assertj.core.api.Assertions.assertThat;

public class JwtUtilTest {

    private JwtUtil jwtUtil;
    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        // Manually inject private @Value fields using ReflectionTestUtils
        ReflectionTestUtils.setField(jwtUtil, "jwtSecret", "3cfa76f1406518a4d46f9011707018318e809315d18d41d13f9c6e5e8e89f899");
        ReflectionTestUtils.setField(jwtUtil, "jwtExpirationInMs", 3600000L); // 1 hour expiration

        userDetails = new User("john@example.com", "password123", Collections.emptyList());
    }

    @Test
    void generateToken_ProducesNonNullAndNotEmptyToken() {
        // Act
        String token = jwtUtil.generateToken(userDetails);

        // Assert
        assertThat(token).isNotNull().isNotEmpty();
    }

    @Test
    void extractUsername_ReturnsCorrectEmail() {
        // Arrange
        String token = jwtUtil.generateToken(userDetails);

        // Act
        String username = jwtUtil.extractUsername(token);

        // Assert
        assertThat(username).isEqualTo("john@example.com");
    }

    @Test
    void validateToken_ReturnsTrueForValidToken() {
        // Arrange
        String token = jwtUtil.generateToken(userDetails);

        // Act
        Boolean isValid = jwtUtil.validateToken(token, userDetails);

        // Assert
        assertThat(isValid).isTrue();
    }

    @Test
    void validateToken_ReturnsFalseForDifferentUser() {
        // Arrange
        String token = jwtUtil.generateToken(userDetails);
        UserDetails differentUser = new User("bob@example.com", "password123", Collections.emptyList());

        // Act
        Boolean isValid = jwtUtil.validateToken(token, differentUser);

        // Assert
        assertThat(isValid).isFalse();
    }

    @Test
    void validateToken_ReturnsFalseForExpiredToken() {
        // Arrange
        // Set short expiration (1 ms) to simulate expiration
        ReflectionTestUtils.setField(jwtUtil, "jwtExpirationInMs", 1L);
        String token = jwtUtil.generateToken(userDetails);

        // Wait a tiny bit (2 ms) so it expires
        try {
            Thread.sleep(5);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        // Create a new util with standard validation key to parse it
        JwtUtil validatorUtil = new JwtUtil();
        ReflectionTestUtils.setField(validatorUtil, "jwtSecret", "3cfa76f1406518a4d46f9011707018318e809315d18d41d13f9c6e5e8e89f899");
        ReflectionTestUtils.setField(validatorUtil, "jwtExpirationInMs", 3600000L);

        // Act & Assert
        // Parsing an expired token throws ExpiredJwtException, which means it fails validation
        try {
            Boolean isValid = validatorUtil.validateToken(token, userDetails);
            assertThat(isValid).isFalse();
        } catch (Exception e) {
            // Expired token parsing throws exception, which is also correct validation failure behavior
            assertThat(e.getClass().getSimpleName()).contains("ExpiredJwtException");
        }
    }
}
