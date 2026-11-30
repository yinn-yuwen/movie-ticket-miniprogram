package com.oy.cinema.dto;

import java.util.List;

public class ShowtimeDto {
    private String id;
    private String movieId;
    private String cinemaId;
    private String date;
    private String startTime;
    private String hall;
    private String language;
    private int price;
    private int seatRows;
    private int seatCols;
    private List<String> soldSeats;
    private String cinemaName;
    private String movieTitle;
    private String remainLine;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMovieId() { return movieId; }
    public void setMovieId(String movieId) { this.movieId = movieId; }
    public String getCinemaId() { return cinemaId; }
    public void setCinemaId(String cinemaId) { this.cinemaId = cinemaId; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    public String getHall() { return hall; }
    public void setHall(String hall) { this.hall = hall; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public int getPrice() { return price; }
    public void setPrice(int price) { this.price = price; }
    public int getSeatRows() { return seatRows; }
    public void setSeatRows(int seatRows) { this.seatRows = seatRows; }
    public int getSeatCols() { return seatCols; }
    public void setSeatCols(int seatCols) { this.seatCols = seatCols; }
    public List<String> getSoldSeats() { return soldSeats; }
    public void setSoldSeats(List<String> soldSeats) { this.soldSeats = soldSeats; }
    public String getCinemaName() { return cinemaName; }
    public void setCinemaName(String cinemaName) { this.cinemaName = cinemaName; }
    public String getMovieTitle() { return movieTitle; }
    public void setMovieTitle(String movieTitle) { this.movieTitle = movieTitle; }
    public String getRemainLine() { return remainLine; }
    public void setRemainLine(String remainLine) { this.remainLine = remainLine; }
}
