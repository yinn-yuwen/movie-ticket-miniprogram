package com.oy.cinema.service;

import com.oy.cinema.dto.CommentDto;
import com.oy.cinema.entity.CommentEntity;
import com.oy.cinema.repository.CommentRepository;
import com.oy.cinema.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentService {
    /** 与小程序端 textarea maxlength 保持一致 */
    private static final int MAX_CONTENT_LENGTH = 300;
    private static final int MAX_AUTHOR_LENGTH = 64;
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final CommentRepository commentRepository;
    private final MovieRepository movieRepository;

    public CommentService(CommentRepository commentRepository, MovieRepository movieRepository) {
        this.commentRepository = commentRepository;
        this.movieRepository = movieRepository;
    }

    public List<CommentDto> listByMovie(String movieId) {
        if (movieId == null || movieId.trim().isEmpty()) {
            throw new IllegalArgumentException("movieId 不能为空");
        }
        return commentRepository.findByMovieIdOrderByCreatedAtAsc(movieId.trim()).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public CommentDto add(Long userId, String movieId, String author, String content) {
        String mid = movieId == null ? "" : movieId.trim();
        if (mid.isEmpty()) {
            throw new IllegalArgumentException("movieId 不能为空");
        }
        if (!movieRepository.existsById(mid)) {
            throw new IllegalArgumentException("影片不存在");
        }
        String text = content == null ? "" : content.trim();
        if (text.isEmpty()) {
            throw new IllegalArgumentException("评论内容不能为空");
        }
        if (text.length() > MAX_CONTENT_LENGTH) {
            throw new IllegalArgumentException("评论最多 " + MAX_CONTENT_LENGTH + " 字");
        }
        String nickname = author == null ? "" : author.trim();
        if (nickname.isEmpty()) {
            nickname = "匿名影迷";
        }
        if (nickname.length() > MAX_AUTHOR_LENGTH) {
            nickname = nickname.substring(0, MAX_AUTHOR_LENGTH);
        }

        CommentEntity c = new CommentEntity();
        c.setUserId(userId == null ? 0L : userId);
        c.setMovieId(mid);
        c.setAuthor(nickname);
        c.setContent(text);
        commentRepository.save(c);
        return toDto(c);
    }

    private CommentDto toDto(CommentEntity c) {
        String time = c.getCreatedAt() == null ? "" : c.getCreatedAt().format(DATE_FORMAT);
        return new CommentDto(c.getAuthor(), c.getContent(), time);
    }
}
