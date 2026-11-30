package com.oy.cinema.controller;

import com.oy.cinema.dto.ApiResponse;
import com.oy.cinema.dto.CommentDto;
import com.oy.cinema.dto.CreateOrderRequest;
import com.oy.cinema.dto.LoginRequest;
import com.oy.cinema.dto.LoginResponse;
import com.oy.cinema.dto.MovieDto;
import com.oy.cinema.dto.OrderDto;
import com.oy.cinema.dto.ShowtimeDto;
import com.oy.cinema.entity.CinemaEntity;
import com.oy.cinema.repository.CinemaRepository;
import com.oy.cinema.service.CommentService;
import com.oy.cinema.service.MovieService;
import com.oy.cinema.service.OrderService;
import com.oy.cinema.service.ShowtimeService;
import com.oy.cinema.service.UserService;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final MovieService movieService;
    private final ShowtimeService showtimeService;
    private final OrderService orderService;
    private final UserService userService;
    private final CommentService commentService;
    private final CinemaRepository cinemaRepository;

    public ApiController(MovieService movieService, ShowtimeService showtimeService, OrderService orderService,
                         UserService userService, CommentService commentService, CinemaRepository cinemaRepository) {
        this.movieService = movieService;
        this.showtimeService = showtimeService;
        this.orderService = orderService;
        this.userService = userService;
        this.commentService = commentService;
        this.cinemaRepository = cinemaRepository;
    }

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("ok");
    }

    @PostMapping("/auth/login")
    public ApiResponse<LoginResponse> login(@RequestBody LoginRequest req) {
        return ApiResponse.ok(userService.login(req));
    }

    @GetMapping("/movies")
    public ApiResponse<List<MovieDto>> movies(@RequestParam(required = false) String status) {
        if (status != null && !status.trim().isEmpty()) {
            return ApiResponse.ok(movieService.listByStatus(status.trim()));
        }
        return ApiResponse.ok(movieService.listAll());
    }

    @GetMapping("/movies/banners")
    public ApiResponse<List<MovieDto>> banners() {
        return ApiResponse.ok(movieService.listBanners());
    }

    @GetMapping("/movies/{id}")
    public ApiResponse<MovieDto> movie(@PathVariable String id) {
        return movieService.getById(id)
                .map(ApiResponse::ok)
                .orElseGet(() -> ApiResponse.fail("影片不存在"));
    }

    @GetMapping("/cinemas")
    public ApiResponse<List<CinemaEntity>> cinemas() {
        return ApiResponse.ok(cinemaRepository.findAll(Sort.by(Sort.Direction.ASC, "id")));
    }

    @GetMapping("/showtimes")
    public ApiResponse<List<ShowtimeDto>> showtimes(
            @RequestParam(required = false) String movieId,
            @RequestParam(required = false) String cinemaId) {
        return ApiResponse.ok(showtimeService.list(movieId, cinemaId));
    }

    @GetMapping("/showtimes/{id}")
    public ApiResponse<ShowtimeDto> showtime(@PathVariable String id) {
        return showtimeService.getById(id)
                .map(ApiResponse::ok)
                .orElseGet(() -> ApiResponse.fail("场次不存在"));
    }

    @PostMapping("/orders")
    public ApiResponse<OrderDto> createOrder(@RequestBody CreateOrderRequest req) {
        return ApiResponse.ok(orderService.create(req));
    }

    @GetMapping("/orders")
    public ApiResponse<List<OrderDto>> orders(@RequestParam(required = false) Long userId) {
        if (userId == null) {
            return ApiResponse.fail("缺少 userId 参数");
        }
        return ApiResponse.ok(orderService.listByUser(userId));
    }

    @GetMapping("/orders/{id}")
    public ApiResponse<OrderDto> order(@PathVariable String id) {
        return orderService.getById(id)
                .map(ApiResponse::ok)
                .orElseGet(() -> ApiResponse.fail("订单不存在"));
    }

    @GetMapping("/users/{userId}/favorites")
    public ApiResponse<List<String>> favorites(@PathVariable Long userId) {
        return ApiResponse.ok(userService.listFavoriteMovieIds(userId));
    }

    @PostMapping("/users/{userId}/favorites/{movieId}/toggle")
    public ApiResponse<Map<String, Boolean>> toggleFavorite(@PathVariable Long userId, @PathVariable String movieId) {
        return ApiResponse.ok(toggleResult(userService.toggleFavorite(userId, movieId)));
    }

    @GetMapping("/users/{userId}/reminders")
    public ApiResponse<List<String>> reminders(@PathVariable Long userId) {
        return ApiResponse.ok(userService.listRemindMovieIds(userId));
    }

    @PostMapping("/users/{userId}/reminders/{movieId}/toggle")
    public ApiResponse<Map<String, Boolean>> toggleRemind(@PathVariable Long userId, @PathVariable String movieId) {
        return ApiResponse.ok(toggleResult(userService.toggleRemind(userId, movieId)));
    }

    @GetMapping("/movies/{movieId}/comments")
    public ApiResponse<List<CommentDto>> comments(@PathVariable String movieId) {
        return ApiResponse.ok(commentService.listByMovie(movieId));
    }

    @PostMapping("/movies/{movieId}/comments")
    public ApiResponse<CommentDto> addComment(@PathVariable String movieId, @RequestBody Map<String, String> body) {
        Long userId = parseUserId(body.get("userId"));
        String author = body.get("author");
        String content = body.get("content");
        return ApiResponse.ok(commentService.add(userId, movieId, author, content));
    }

    private static Map<String, Boolean> toggleResult(boolean on) {
        Map<String, Boolean> body = new HashMap<>();
        body.put("on", on);
        return body;
    }

    private static Long parseUserId(String raw) {
        if (raw == null || raw.trim().isEmpty()) return 0L;
        try {
            return Long.parseLong(raw.trim());
        } catch (NumberFormatException e) {
            return 0L;
        }
    }
}
