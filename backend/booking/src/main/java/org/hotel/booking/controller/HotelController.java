package org.hotel.booking.controller;

import org.hotel.booking.model.Hotel;
import org.hotel.booking.model.Room;
import org.hotel.booking.service.HotelService;
import org.hotel.booking.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hotels")
public class HotelController {
    @Autowired
    private HotelService hotelService;
    @Autowired
    private RoomService roomService;

    @PostMapping("/add")
    public ResponseEntity<Hotel> addHotel(@RequestBody Hotel hotel) {
        return ResponseEntity.ok(hotelService.adaugaHotel(hotel));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Hotel>> getAllHotels() {
        return ResponseEntity.ok(hotelService.listeazaToateHotelurile());
    }

    @GetMapping("/filter")
    public ResponseEntity<List<Hotel>> filterHotels(@RequestParam(required = false) Integer stele, @RequestParam(required = false) String oras) {
        if(stele != null) return ResponseEntity.ok(hotelService.filtreazaDupaStele(stele));
        if(oras != null) return ResponseEntity.ok(hotelService.cautaDupaOras(oras));
        return ResponseEntity.ok(hotelService.listeazaToateHotelurile());
    }

    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<List<Room>> getRoomsByHotel(@PathVariable Long hotelId) {
        List<Room> camere = roomService.getCamereByHotel(hotelId);
        return ResponseEntity.ok(camere);
    }

    @CrossOrigin(origins = "*")
    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateHotel(@PathVariable Long id, @RequestBody Hotel hotelDetails) {
        try {
            Hotel updatedHotel = hotelService.updateHotel(id, hotelDetails);
            return ResponseEntity.ok(updatedHotel);
        } catch (Exception e) {return ResponseEntity.status(500).body("Eroare la server: " + e.getMessage());}
    }

    @CrossOrigin(origins = "*")
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteHotel(@PathVariable Long id) {
        try {
            hotelService.stergeHotel(id);
            return ResponseEntity.ok("Succes: Hotelul a fost sters");
        } catch (Exception e) { return ResponseEntity.badRequest().body("Eroare: Nu am putut sterge hotelul. Are rezervări active");}
    }
}
