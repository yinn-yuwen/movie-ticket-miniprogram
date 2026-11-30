package com.oy.cinema.dto;

import java.util.List;

public class OrderDto {
    private String id;
    private String movieId;
    private String cinemaId;
    private String showtimeId;
    private List<String> seats;
    private int totalPrice;
    private String status;
    private String createdAt;
    private String movieTitle;
    private String cinemaName;
    private String showtimeLine;
    private String seatsLine;
    private String statusLabel;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMovieId() { return movieId; }
    public void setMovieId(String movieId) { this.movieId = movieId; }
    public String getCinemaId() { return cinemaId; }
    public void setCinemaId(String cinemaId) { this.cinemaId = cinemaId; }
    public String getShowtimeId() { return showtimeId; }
    public void setShowtimeId(String showtimeId) { this.showtimeId = showtimeId; }
    public List<String> getSeats() { return seats; }
    public void setSeats(List<String> seats) { this.seats = seats; }
    public int getTotalPrice() { return totalPrice; }
    public void setTotalPrice(int totalPrice) { this.totalPrice = totalPrice; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getMovieTitle() { return movieTitle; }
    public void setMovieTitle(String movieTitle) { this.movieTitle = movieTitle; }
    public String getCinemaName() { return cinemaName; }
    public void setCinemaName(String cinemaName) { this.cinemaName = cinemaName; }
    public String getShowtimeLine() { return showtimeLine; }
    public void setShowtimeLine(String showtimeLine) { this.showtimeLine = showtimeLine; }
    public String getSeatsLine() { return seatsLine; }
    public void setSeatsLine(String seatsLine) { this.seatsLine = seatsLine; }
    public String getStatusLabel() { return statusLabel; }
    public void setStatusLabel(String statusLabel) { this.statusLabel = statusLabel; }
}
