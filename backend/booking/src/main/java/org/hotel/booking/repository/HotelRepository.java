package org.hotel.booking.repository;

import org.hotel.booking.model.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Long> {
    List<Hotel> findByStele(int stele);
    List<Hotel> findByOras(String oras);
}
