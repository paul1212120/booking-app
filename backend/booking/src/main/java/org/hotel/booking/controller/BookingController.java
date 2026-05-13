package org.hotel.booking.controller;

import org.hotel.booking.model.Booking;
import org.hotel.booking.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    @Autowired
    private BookingService bookingService;

    @PostMapping("/add")
    public ResponseEntity<?> adaugaRezervare(@RequestBody Map<String, Object> payload) {
        try {
            Long userId = Long.valueOf(payload.get("userId").toString());
            Long roomId = Long.valueOf(payload.get("roomId").toString());
            String checkIn = payload.get("dataInceput").toString();
            String checkOut = payload.get("dataSfarsit").toString();

            Booking rezervare = bookingService.creeazaRezervare(userId, roomId, checkIn, checkOut);
            return ResponseEntity.ok(rezervare);
        } catch (RuntimeException e) { return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) { return ResponseEntity.internalServerError().body("Eroare: " + e.getMessage());}
    }

    @GetMapping("/all")
    public List<Booking> findAll() {
        return bookingService.getAllBookings();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Booking>> getIstoric(@PathVariable Long userId) {
        return ResponseEntity.ok(bookingService.getIstoricUser(userId));
    }

    @CrossOrigin(origins = "*")
    @DeleteMapping("/cancel/{id}")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {
        try {
            bookingService.anuleazaRezervare(id);
            return ResponseEntity.ok("Rezervarea a fost anulata cu succes");
        } catch (RuntimeException e) { return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) { return ResponseEntity.internalServerError().body("Eroare la server");}
    }

    @PutMapping("/validate/{id}")
    public ResponseEntity<Booking> validate(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.schimbaStatus(id, "VALIDATED"));
    }

    @PutMapping("/check-in/{id}")
    public ResponseEntity<Booking> checkIn(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.schimbaStatus(id, "ACTIVE"));
    }

    @PutMapping("/check-out/{id}")
    public ResponseEntity<String> checkOut(@PathVariable Long id) {
        String msj = bookingService.checkOut(id);
        if(msj.startsWith("Succes")) return ResponseEntity.ok(msj);
        else return ResponseEntity.badRequest().body(msj);
    }

    @CrossOrigin(origins = "*")
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable Long id, @RequestParam String newStatus) {
        return ResponseEntity.ok(bookingService.schimbaStatus(id, newStatus));
    }
}