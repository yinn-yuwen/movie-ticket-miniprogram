package com.oy.cinema.service;

import com.oy.cinema.dto.CommentDto;
import com.oy.cinema.dto.MovieDto;
import com.oy.cinema.entity.CommentEntity;
import com.oy.cinema.entity.MovieEntity;
import com.oy.cinema.repository.CommentRepository;
import com.oy.cinema.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MovieService {
    private final MovieRepository movieRepository;
    private final CommentRepository commentRepository;

    public MovieService(MovieRepository movieRepository, CommentRepository commentRepository) {
        this.movieRepository = movieRepository;
        this.commentRepository = commentRepository;
    }

    public List<MovieDto> listAll() {
        return movieRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<MovieDto> listByStatus(String status) {
        return movieRepository.findByStatus(status).stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<MovieDto> listBanners() {
        return movieRepository.findByBannerTrue().stream().map(this::toDto).collect(Collectors.toList());
    }

    public Optional<MovieDto> getById(String id) {
        return movieRepository.findById(id).map(this::toDto);
    }

    private MovieDto toDto(MovieEntity e) {
        MovieDto d = new MovieDto();
        d.setId(e.getId());
        d.setTitle(e.getTitle());
        d.setCover(e.getCover());
        String types = e.getTypes();
        d.setTypes(types == null || types.trim().isEmpty()
                ? Collections.emptyList()
                : Arrays.stream(types.split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .collect(Collectors.toList()));
        d.setYear(e.getYear());
        d.setRegion(e.getRegion());
        d.setRating(e.getRating());
        d.setSummary(e.getSummary());
        d.setVideoUrl(e.getVideoUrl());
        d.setStatus(e.getStatus());
        d.setDuration(e.getDuration());
        d.setBanner(e.isBanner());
        List<CommentDto> comments = commentRepository.findByMovieIdOrderByCreatedAtAsc(e.getId()).stream()
                .map(this::commentToDto).collect(Collectors.toList());
        d.setInitialComments(comments);
        return d;
    }

    private CommentDto commentToDto(CommentEntity c) {
        String time = c.getCreatedAt() == null ? ""
                : c.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        return new CommentDto(c.getAuthor(), c.getContent(), time);
    }
}
