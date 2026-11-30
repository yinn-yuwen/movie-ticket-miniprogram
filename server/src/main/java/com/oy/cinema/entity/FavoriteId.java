package com.oy.cinema.entity;

import java.io.Serializable;
import java.util.Objects;

public class FavoriteId implements Serializable {
    private Long userId;
    private String movieId;

    public FavoriteId() {}
    public FavoriteId(Long userId, String movieId) {
        this.userId = userId;
        this.movieId = movieId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        FavoriteId that = (FavoriteId) o;
        return Objects.equals(userId, that.userId) && Objects.equals(movieId, that.movieId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, movieId);
    }
}
