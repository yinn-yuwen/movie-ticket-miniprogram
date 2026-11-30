package com.oy.cinema.repository;

import com.oy.cinema.entity.ReminderEntity;
import com.oy.cinema.entity.ReminderId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReminderRepository extends JpaRepository<ReminderEntity, ReminderId> {
    List<ReminderEntity> findByUserId(Long userId);
    boolean existsByUserIdAndMovieId(Long userId, String movieId);
}
