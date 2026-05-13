package org.hotel.booking.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "hotels")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class Hotel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nume;
    private String oras;
    private String adresa;
    private int stele;
    private String descriere;

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.ALL) //un hotel are o camera sau mai multe disponibile
    @JsonIgnoreProperties("hotel")
    private List<Room> rooms;
}
