package org.hotel.booking.repository;

import org.hotel.booking.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByPretLessThanEqual(Double pretMax);
    List<Room> findByHotelId(Long hotelId);
}
