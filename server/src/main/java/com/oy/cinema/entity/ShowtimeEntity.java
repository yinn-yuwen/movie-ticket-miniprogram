package com.oy.cinema.entity;

import javax.persistence.*;

@Entity
@Table(name = "showtimes")
public class ShowtimeEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "movie_id", length = 32)
    private String movieId;

    @Column(name = "cinema_id", length = 32)
    private String cinemaId;

    @Column(length = 16)
    private String date;

    @Column(name = "start_time", length = 8)
    private String startTime;

    @Column(length = 64)
    private String hall;

    @Column(length = 16)
    private String language;

    private int price;
    private int seatRows;
    private int seatCols;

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
}
