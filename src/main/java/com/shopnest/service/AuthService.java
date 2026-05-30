package com.shopnest.service;

import com.shopnest.dto.LoginRequest;
import com.shopnest.dto.RegisterRequest;

public interface AuthService {
    String login(LoginRequest loginRequest);
    String register(RegisterRequest registerRequest);
}
