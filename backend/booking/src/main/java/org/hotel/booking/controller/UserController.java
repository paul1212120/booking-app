package org.hotel.booking.controller;

import org.hotel.booking.model.User;
import org.hotel.booking.repository.UserRepository;
import org.hotel.booking.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;
    @Autowired
    private UserRepository userRepository;

    @PutMapping("/change-password")
    public ResponseEntity<String> changePassword(@RequestParam String email, @RequestParam String oldPass, @RequestParam String newPass) {
        String msj = userService.schimbareParola(email, oldPass, newPass);
        if(msj.startsWith("Succes")) return ResponseEntity.ok(msj);
        else return ResponseEntity.badRequest().body(msj);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if(email != null && email.contains("@")) return ResponseEntity.ok("Succes: Mail trimis");
        return ResponseEntity.badRequest().body("Eroare: Email invalid");
    }

    @GetMapping("/all")
    public ResponseEntity<List<User>> getAll() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/change-role/{id}")
    public ResponseEntity<String> changeRole(@PathVariable Long id, @RequestParam String role) {
        String msj = userService.schimbaRol(id, role);
        if(msj.startsWith("Succes")) return ResponseEntity.ok(msj);
        else return ResponseEntity.badRequest().body(msj);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            userRepository.deleteById(id);
            return ResponseEntity.ok("Utilizator sters");
        } catch (Exception e) {return ResponseEntity.badRequest().body("Utilizatorul are rezervari active");}
    }

    @PutMapping("/update-role/{id}")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestParam String newRol) {
        User user = userRepository.findById(id).orElse(null);
        if(user != null) {
            user.setRol(newRol);
            userRepository.save(user);
            return ResponseEntity.ok("Rol actualizat: " + newRol);
        }
        return ResponseEntity.badRequest().body("Utilizator negasit");
    }
}