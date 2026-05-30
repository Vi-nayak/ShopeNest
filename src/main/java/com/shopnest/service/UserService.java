package com.shopnest.service;

import com.shopnest.dto.UserDto;

public interface UserService {
    UserDto getUserProfile(String email);
}
