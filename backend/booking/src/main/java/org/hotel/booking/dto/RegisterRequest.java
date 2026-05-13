package org.hotel.booking.dto;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter
public class RegisterRequest {
    private String email;
    private String parola;
    private String nume;
}