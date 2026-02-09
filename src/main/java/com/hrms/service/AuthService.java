package com.hrms.service;

import com.hrms.model.User;
import com.hrms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {
    @Autowired
    private UserRepository userRepository;

    // Simple in-memory token store for MVP
    private final Map<String, User> tokens = new ConcurrentHashMap<>();

    public String login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!user.getPassword().equals(password)) { // In real app, use BCrypt
            throw new RuntimeException("Invalid password");
        }

        String token = UUID.randomUUID().toString();
        tokens.put(token, user);
        return token;
    }

    public User register(User user) {
        // Simple plain text password for MVP compliance (strict no external deps requirement interpretations usually allow spring security crypto but keep it simple)
        return userRepository.save(user);
    }

    public User validateToken(String token) {
        return tokens.get(token);
    }
}
