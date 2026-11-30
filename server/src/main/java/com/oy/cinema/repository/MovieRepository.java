package com.oy.cinema.repository;

import com.oy.cinema.entity.MovieEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MovieRepository extends JpaRepository<MovieEntity, String> {
    List<MovieEntity> findByStatus(String status);
    List<MovieEntity> findByBannerTrue();
}
