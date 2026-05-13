package org.hotel.booking.repository;

import org.hotel.booking.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserId(Long userId);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.room.id = :roomId " + "AND b.status != 'CANCELLED' " +
            "AND :start < b.dataSfarsit AND :sfarsit > b.dataInceput")
    boolean existsOverlappingBookings(@Param("roomId") Long roomId,
                                      @Param("start") LocalDate start,
                                      @Param("sfarsit") LocalDate sfarsit);
}
