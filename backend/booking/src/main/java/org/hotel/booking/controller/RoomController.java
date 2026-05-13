package org.hotel.booking.controller;

import org.hotel.booking.model.Room;
import org.hotel.booking.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    @Autowired
    private RoomService roomService;

    @PostMapping("/add/{hotelId}")
    public ResponseEntity<Room> addRoom(@PathVariable Long hotelId, @RequestBody Room room) {
        return ResponseEntity.ok(roomService.adaugaCameraLaHotel(hotelId, room));
    }

    @PutMapping("/update-price/{id}")
    public ResponseEntity<String> updatePrice(@PathVariable Long id, @RequestParam Double price) {
        String msj = roomService.actualizeazaPret(id, price);
        if(msj.startsWith("Succes")) return ResponseEntity.ok(msj);
        else return ResponseEntity.badRequest().body(msj);
    }

    @GetMapping("/filter")
    public ResponseEntity<List<Room>> filterRoomsByPrice(@RequestParam Double maxPrice) {
        return ResponseEntity.ok(roomService.filtreazaDupaPret(maxPrice));
    }

    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<List<Room>> getRoomsByHotel(@PathVariable Long hotelId) {
        return ResponseEntity.ok(roomService.getCamereByHotel(hotelId));
    }
}
