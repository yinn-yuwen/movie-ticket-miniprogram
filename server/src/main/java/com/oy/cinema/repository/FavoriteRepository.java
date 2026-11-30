package com.oy.cinema.repository;

import com.oy.cinema.entity.FavoriteEntity;
import com.oy.cinema.entity.FavoriteId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FavoriteRepository extends JpaRepository<FavoriteEntity, FavoriteId> {
    List<FavoriteEntity> findByUserId(Long userId);
    boolean existsByUserIdAndMovieId(Long userId, String movieId);
}
