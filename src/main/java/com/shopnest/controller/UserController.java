package com.shopnest.controller;

import com.shopnest.dto.UserDto;
import com.shopnest.entity.User;
import com.shopnest.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getUserProfile(@AuthenticationPrincipal User user) {
        UserDto userDto = userService.getUserProfile(user.getEmail());
        return ResponseEntity.ok(userDto);
    }
}
