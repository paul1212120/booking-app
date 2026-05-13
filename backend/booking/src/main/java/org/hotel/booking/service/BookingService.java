package org.hotel.booking.service;

import jakarta.transaction.Transactional;
import org.hotel.booking.model.*;
import org.hotel.booking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BookingService {
    @Autowired
    private BookingRepository bookingRepository;
    @Autowired
    private RoomRepository roomRepository;
    @Autowired
    private UserRepository userRepository;

    public Booking creeazaRezervare(Long userId, Long roomId, String startStr, String sfarsitStr) {
        LocalDate start = LocalDate.parse(startStr);
        LocalDate sfarsit = LocalDate.parse(sfarsitStr);

        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("Eroare: Utilizatorul nu a fost gasit"));
        Room room = roomRepository.findById(roomId).orElseThrow(() -> new RuntimeException("Eroare: Camera nu exista"));

        boolean esteOcupata = bookingRepository.existsOverlappingBookings(roomId, start, sfarsit);

        if(esteOcupata) throw new RuntimeException("Camera este deja rezervata în aceasta perioada");

        long nopti = ChronoUnit.DAYS.between(start, sfarsit);
        if(nopti <= 0) throw new RuntimeException("Eroare: Data de plecare trebuie să fie dupa data de sosire");

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setRoom(room);
        booking.setDataInceput(start);
        booking.setDataSfarsit(sfarsit);
        booking.setPretTotal(nopti * room.getPret());
        booking.setStatus("PENDING");
        return bookingRepository.save(booking);
    }

    public List<Booking> getIstoricUser(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    @Transactional
    public Booking schimbaStatus(Long id, String noulStatus) {
        Booking b = bookingRepository.findById(id).orElseThrow();

        if(noulStatus.equals("ACTIVE")) { b.getRoom().setDisponibil(false);}
        else if(noulStatus.equals("FINISHED")) { b.getRoom().setDisponibil(true);}

        b.setStatus(noulStatus);
        return bookingRepository.save(b);
    }

    public String checkOut(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if(booking == null) return "Eroare: Rezervarea nu exista";
        booking.setStatus("COMPLETED");

        Room room = booking.getRoom();
        room.setDisponibil(true);

        bookingRepository.save(booking);
        roomRepository.save(room);

        return "Succes: Check-out efectuat; Camera " + room.getNumarCamera() + " este acum libera";
    }


    public void anuleazaRezervare(Long id) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Rezervarea nu a fost gasita"));

        LocalDate astazi = LocalDate.now();
        LocalDate dataCheckIn = booking.getDataInceput();

        long zileRamase = ChronoUnit.DAYS.between(astazi, dataCheckIn);

        if(zileRamase < 3) throw new RuntimeException("Conform politicii, anularea este permisa cu cel putin 3 zile inainte de check-in");
        bookingRepository.delete(booking);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
}
