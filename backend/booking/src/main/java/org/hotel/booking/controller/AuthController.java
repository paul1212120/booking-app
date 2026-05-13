package org.hotel.booking.controller;

import org.hotel.booking.dto.LoginRequest;
import org.hotel.booking.dto.RegisterRequest;
import org.hotel.booking.model.User;
import org.hotel.booking.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        String msj = userService.creareCont(request.getEmail(), request.getParola(), request.getNume());

        if(msj.startsWith("Succes")) return ResponseEntity.ok(msj);
        else return ResponseEntity.badRequest().body(msj);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        User user = userService.login(request.getEmail(), request.getParola());

        if(user != null) return ResponseEntity.ok(user);
        else return ResponseEntity.status(401).body("Email/parola gresita");
    }
}