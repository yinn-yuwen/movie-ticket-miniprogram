package com.oy.cinema.repository;

import com.oy.cinema.entity.CommentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<CommentEntity, Long> {
    List<CommentEntity> findByMovieIdOrderByCreatedAtAsc(String movieId);
}
