package org.hotel.booking.service;

import org.hotel.booking.model.User;
import org.hotel.booking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    public String creareCont(String email, String parola, String nume) {
        if(userRepository.findByEmail(email).isPresent()) return "Eroare: Mail-ul exista";

        String regex = "^(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$"; //parola trebuie sa aiba 8 litere, un simbol, o cifra si o litera mare
        if(!parola.matches(regex)) return "Eroare: Parola nu respecta cerintele";

        User user = new User();
        user.setEmail(email);
        user.setParola(passwordEncoder.encode(parola));
        user.setNume(nume);
        user.setRol("CLIENT");
        userRepository.save(user);
        return "Succes: Cont nou";
    }

    public User login(String email, String parola) {
        User user = userRepository.findByEmail(email).orElse(null);
        if(user != null && passwordEncoder.matches(parola, user.getParola())) return user;
        return null;
    }

    public String schimbareParola(String email, String parolaVeche, String parolaNoua) {
        User user = userRepository.findByEmail(email).orElse(null);
        if(user == null) return "Eroare: Utilizator negasit";
        if(!passwordEncoder.matches(parolaVeche, user.getParola())) return "Eroare: Parola veche este incorecta";

        String regex = "^(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$";
        if(!parolaNoua.matches(regex)) return "Eroare: Noua parola nu respecta cerintele";

        user.setParola(passwordEncoder.encode(parolaNoua));
        userRepository.save(user);
        return "Succes: Parola a fost schimbata cu succes";
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public String schimbaRol(Long id, String noulRol) {
        User user = userRepository.findById(id).orElse(null);
        if(user == null) return "Eroare: Utilizatorul nu exista";

        if(!noulRol.equals("CLIENT") && !noulRol.equals("ADMIN") && !noulRol.equals("EMPLOYEE")) return "Eroare: Rol invalid";

        user.setRol(noulRol);
        userRepository.save(user);
        return "Succes: Rolul utilizatorului " + user.getNume() + " a fost schimbat in " + noulRol;
    }

}