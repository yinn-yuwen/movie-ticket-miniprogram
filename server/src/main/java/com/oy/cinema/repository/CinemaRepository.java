package com.oy.cinema.repository;

import com.oy.cinema.entity.CinemaEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CinemaRepository extends JpaRepository<CinemaEntity, String> {}
