package com.oy.cinema.repository;

import com.oy.cinema.entity.ShowtimeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShowtimeRepository extends JpaRepository<ShowtimeEntity, String> {
    List<ShowtimeEntity> findByMovieId(String movieId);
    List<ShowtimeEntity> findByMovieIdAndCinemaId(String movieId, String cinemaId);
    List<ShowtimeEntity> findByCinemaId(String cinemaId);
}
