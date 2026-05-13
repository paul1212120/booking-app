package org.hotel.booking.service;

import org.hotel.booking.model.Hotel;
import org.hotel.booking.repository.HotelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class HotelService {
    @Autowired
    private HotelRepository hotelRepository;

    public Hotel adaugaHotel(Hotel hotel) {
        return hotelRepository.save(hotel);
    }

    public List<Hotel> listeazaToateHotelurile() {
        return hotelRepository.findAll();
    }

    public List<Hotel> filtreazaDupaStele(int stele) {
        return hotelRepository.findByStele(stele);
    }

    public List<Hotel> cautaDupaOras(String oras) {
        return hotelRepository.findByOras(oras);
    }

    public Hotel updateHotel(Long id, Hotel hotelDetails) {
        Hotel hotel = hotelRepository.findById(id).orElseThrow(() -> new RuntimeException("Hotelul nu exista"));
        hotel.setNume(hotelDetails.getNume());
        hotel.setOras(hotelDetails.getOras());
        hotel.setStele(hotelDetails.getStele());
        return hotelRepository.save(hotel);
    }

    public void stergeHotel(Long id) {
        hotelRepository.deleteById(id);
    }
}
