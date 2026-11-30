package com.oy.cinema.dto;

import java.util.List;

public class CreateOrderRequest {
    private Long userId;
    private String showtimeId;
    private List<String> seats;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getShowtimeId() { return showtimeId; }
    public void setShowtimeId(String showtimeId) { this.showtimeId = showtimeId; }
    public List<String> getSeats() { return seats; }
    public void setSeats(List<String> seats) { this.seats = seats; }
}
