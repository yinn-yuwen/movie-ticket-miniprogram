package com.oy.cinema.service;

import com.oy.cinema.dto.CreateOrderRequest;
import com.oy.cinema.dto.OrderDto;
import com.oy.cinema.entity.OrderEntity;
import com.oy.cinema.entity.ShowtimeEntity;
import com.oy.cinema.entity.SoldSeatEntity;
import com.oy.cinema.repository.CinemaRepository;
import com.oy.cinema.repository.MovieRepository;
import com.oy.cinema.repository.OrderRepository;
import com.oy.cinema.repository.ShowtimeRepository;
import com.oy.cinema.repository.SoldSeatRepository;
import com.oy.cinema.repository.UserRepository;
import com.oy.cinema.util.SeatFormatUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class OrderService {
    /** 与小程序端保持一致：每单最多 4 个座位 */
    private static final int MAX_SEATS_PER_ORDER = 4;
    private static final Pattern SEAT_PATTERN = Pattern.compile("^(\\d{1,2})-(\\d{1,2})$");
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("H:mm");
    private static final DateTimeFormatter CREATED_AT_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final OrderRepository orderRepository;
    private final ShowtimeRepository showtimeRepository;
    private final SoldSeatRepository soldSeatRepository;
    private final MovieRepository movieRepository;
    private final CinemaRepository cinemaRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ShowtimeRepository showtimeRepository,
                        SoldSeatRepository soldSeatRepository, MovieRepository movieRepository,
                        CinemaRepository cinemaRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.showtimeRepository = showtimeRepository;
        this.soldSeatRepository = soldSeatRepository;
        this.movieRepository = movieRepository;
        this.cinemaRepository = cinemaRepository;
        this.userRepository = userRepository;
    }

    public List<OrderDto> listByUser(Long userId) {
        if (userId == null || userId <= 0) {
            throw new IllegalArgumentException("userId 不合法");
        }
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public Optional<OrderDto> getById(String id) {
        if (id == null || id.trim().isEmpty()) {
            return Optional.empty();
        }
        return orderRepository.findById(id).map(this::toDto);
    }

    @Transactional
    public OrderDto create(CreateOrderRequest req) {
        if (req == null) {
            throw new IllegalArgumentException("下单参数不能为空");
        }
        Long userId = req.getUserId();
        if (userId == null || userId <= 0) {
            throw new IllegalArgumentException("请先登录后再购票");
        }
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("用户不存在，请重新登录");
        }

        String showtimeId = req.getShowtimeId() == null ? null : req.getShowtimeId().trim();
        if (showtimeId == null || showtimeId.isEmpty()) {
            throw new IllegalArgumentException("showtimeId 不能为空");
        }
        ShowtimeEntity st = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new IllegalArgumentException("场次不存在"));

        List<String> seats = validateSeats(req.getSeats(), st);
        if (!isActive(st)) {
            throw new IllegalStateException("该场次已开场，无法购票");
        }

        for (String seat : seats) {
            if (soldSeatRepository.existsByShowtimeIdAndSeatKey(showtimeId, seat)) {
                throw new IllegalStateException(
                        "座位 " + SeatFormatUtil.formatSeatDisplay(seat) + " 已被占用，请重选");
            }
        }

        for (String seat : seats) {
            SoldSeatEntity sold = new SoldSeatEntity();
            sold.setShowtimeId(showtimeId);
            sold.setSeatKey(seat);
            soldSeatRepository.save(sold);
        }

        OrderEntity order = new OrderEntity();
        order.setId(newOrderId());
        order.setUserId(userId);
        order.setMovieId(st.getMovieId());
        order.setCinemaId(st.getCinemaId());
        order.setShowtimeId(st.getId());
        order.setSeats(SeatFormatUtil.joinSeats(seats));
        order.setTotalPrice(st.getPrice() * seats.size());
        order.setStatus("paid");
        orderRepository.save(order);
        return toDto(order);
    }

    /** 校验座位格式、数量与影厅范围，并去重 */
    private List<String> validateSeats(List<String> raw, ShowtimeEntity st) {
        if (raw == null || raw.isEmpty()) {
            throw new IllegalArgumentException("请先选择座位");
        }
        if (raw.size() > MAX_SEATS_PER_ORDER) {
            throw new IllegalArgumentException("每单最多购买 " + MAX_SEATS_PER_ORDER + " 个座位");
        }
        Set<String> unique = new LinkedHashSet<>();
        for (String s : raw) {
            if (s == null) continue;
            String key = s.trim();
            Matcher m = SEAT_PATTERN.matcher(key);
            if (!m.matches()) {
                throw new IllegalArgumentException("座位号不合法：" + key);
            }
            int row = Integer.parseInt(m.group(1));
            int col = Integer.parseInt(m.group(2));
            if (row < 0 || row >= st.getSeatRows() || col < 1 || col > st.getSeatCols()) {
                throw new IllegalArgumentException("座位超出影厅范围：" + key);
            }
            unique.add(row + "-" + col);
        }
        if (unique.isEmpty()) {
            throw new IllegalArgumentException("请先选择座位");
        }
        return unique.stream().collect(Collectors.toList());
    }

    private boolean isActive(ShowtimeEntity st) {
        try {
            LocalDate date = LocalDate.parse(st.getDate());
            LocalDate today = LocalDate.now();
            if (date.isAfter(today)) return true;
            if (date.isBefore(today)) return false;
            LocalTime start = LocalTime.parse(st.getStartTime(), TIME_FORMAT);
            return start.isAfter(LocalTime.now());
        } catch (RuntimeException e) {
            // 数据异常时不阻塞下单，交由场次展示层处理
            return true;
        }
    }

    private String newOrderId() {
        return "ord-" + System.currentTimeMillis() + "-"
                + String.format("%04d", ThreadLocalRandom.current().nextInt(10000));
    }

    private OrderDto toDto(OrderEntity o) {
        OrderDto d = new OrderDto();
        d.setId(o.getId());
        d.setMovieId(o.getMovieId());
        d.setCinemaId(o.getCinemaId());
        d.setShowtimeId(o.getShowtimeId());
        d.setSeats(SeatFormatUtil.splitSeats(o.getSeats()));
        d.setTotalPrice(o.getTotalPrice());
        d.setStatus(o.getStatus());
        if (o.getCreatedAt() != null) {
            d.setCreatedAt(o.getCreatedAt().format(CREATED_AT_FORMAT));
        }
        d.setStatusLabel(statusLabel(o.getStatus()));

        movieRepository.findById(o.getMovieId()).ifPresent(m -> d.setMovieTitle(m.getTitle()));
        cinemaRepository.findById(o.getCinemaId()).ifPresent(c -> d.setCinemaName(c.getName()));
        showtimeRepository.findById(o.getShowtimeId()).ifPresent(st ->
                d.setShowtimeLine(st.getDate() + " " + st.getStartTime() + " " + st.getHall()));
        d.setSeatsLine(SeatFormatUtil.formatSeatsLine(o.getSeats()));
        return d;
    }

    private static String statusLabel(String status) {
        if (status == null) return "未知";
        switch (status) {
            case "paid":
                return "已支付";
            case "pending":
                return "待支付";
            case "cancelled":
                return "已取消";
            default:
                return status;
        }
    }
}
