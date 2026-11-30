package com.oy.cinema.entity;

import javax.persistence.*;

@Entity
@Table(name = "favorites")
@IdClass(FavoriteId.class)
public class FavoriteEntity {
    @Id
    @Column(name = "user_id")
    private Long userId;

    @Id
    @Column(name = "movie_id", length = 32)
    private String movieId;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getMovieId() { return movieId; }
    public void setMovieId(String movieId) { this.movieId = movieId; }
}
