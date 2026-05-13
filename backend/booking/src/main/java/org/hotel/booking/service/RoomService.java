package org.hotel.booking.service;

import org.hotel.booking.model.Hotel;
import org.hotel.booking.model.Room;
import org.hotel.booking.repository.HotelRepository;
import org.hotel.booking.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomService {
    @Autowired
    private RoomRepository roomRepository;
    @Autowired
    private HotelRepository hotelRepository;

    public Room adaugaCameraLaHotel(Long hotelId, Room room) {
        Hotel hotel = hotelRepository.findById(hotelId).orElseThrow(() -> new RuntimeException("Eroare: Hotelul " + hotelId + " nu exista"));
        room.setHotel(hotel);
        return roomRepository.save(room);
    }

    public String actualizeazaPret(Long roomId, Double noulPret) {
        Room room = roomRepository.findById(roomId).orElse(null);
        if(room == null) return "Eroare: Camera nu exista";
        if(noulPret == null || noulPret <= 0) return "Eroare: Pretul setat e negativ";
        room.setPret(noulPret);
        roomRepository.save(room);
        return "Succes: Pretul pentru camera " + room.getNumarCamera() + " a fost actualizat la " + noulPret + " RON.";
    }

    public List<Room> filtreazaDupaPret(Double pretMax) {
        return roomRepository.findByPretLessThanEqual(pretMax);
    }

    public List<Room> getCamereByHotel(Long hotelId) {
        return roomRepository.findByHotelId(hotelId);
    }
}
