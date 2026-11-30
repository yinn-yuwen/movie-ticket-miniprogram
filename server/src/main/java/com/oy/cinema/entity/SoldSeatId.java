package com.oy.cinema.entity;

import java.io.Serializable;
import java.util.Objects;

public class SoldSeatId implements Serializable {
    private String showtimeId;
    private String seatKey;

    public SoldSeatId() {}
    public SoldSeatId(String showtimeId, String seatKey) {
        this.showtimeId = showtimeId;
        this.seatKey = seatKey;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SoldSeatId that = (SoldSeatId) o;
        return Objects.equals(showtimeId, that.showtimeId) && Objects.equals(seatKey, that.seatKey);
    }

    @Override
    public int hashCode() {
        return Objects.hash(showtimeId, seatKey);
    }
}
