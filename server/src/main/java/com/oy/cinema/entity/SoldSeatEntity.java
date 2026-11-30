package com.oy.cinema.entity;

import javax.persistence.*;

@Entity
@Table(name = "sold_seats")
@IdClass(SoldSeatId.class)
public class SoldSeatEntity {
    @Id
    @Column(name = "showtime_id", length = 64)
    private String showtimeId;

    @Id
    @Column(name = "seat_key", length = 16)
    private String seatKey;

    public String getShowtimeId() { return showtimeId; }
    public void setShowtimeId(String showtimeId) { this.showtimeId = showtimeId; }
    public String getSeatKey() { return seatKey; }
    public void setSeatKey(String seatKey) { this.seatKey = seatKey; }
}
