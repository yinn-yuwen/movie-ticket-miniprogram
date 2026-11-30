package com.oy.cinema.service;

import com.oy.cinema.dto.ShowtimeDto;
import com.oy.cinema.entity.CinemaEntity;
import com.oy.cinema.entity.MovieEntity;
import com.oy.cinema.entity.ShowtimeEntity;
import com.oy.cinema.entity.SoldSeatEntity;
import com.oy.cinema.repository.CinemaRepository;
import com.oy.cinema.repository.MovieRepository;
import com.oy.cinema.repository.ShowtimeRepository;
import com.oy.cinema.repository.SoldSeatRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ShowtimeService {
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("H:mm");

    private final ShowtimeRepository showtimeRepository;
    private final SoldSeatRepository soldSeatRepository;
    private final CinemaRepository cinemaRepository;
    private final MovieRepository movieRepository;

    public ShowtimeService(ShowtimeRepository showtimeRepository, SoldSeatRepository soldSeatRepository,
                           CinemaRepository cinemaRepository, MovieRepository movieRepository) {
        this.showtimeRepository = showtimeRepository;
        this.soldSeatRepository = soldSeatRepository;
        this.cinemaRepository = cinemaRepository;
        this.movieRepository = movieRepository;
    }

    public List<ShowtimeDto> list(String movieId, String cinemaId) {
        String mid = trim(movieId);
        String cid = trim(cinemaId);
        List<ShowtimeEntity> list;
        if (mid != null) {
            list = cid != null
                    ? showtimeRepository.findByMovieIdAndCinemaId(mid, cid)
                    : showtimeRepository.findByMovieId(mid);
        } else if (cid != null) {
            list = showtimeRepository.findByCinemaId(cid);
        } else {
            list = showtimeRepository.findAll();
        }

        List<ShowtimeEntity> active = filterActive(list);
        // 一次性把排队座位 / 影院名 / 片名查出来，避免每条场次都查一次库
        Map<String, List<String>> soldByShowtime = loadSoldSeats(active);
        Map<String, String> cinemaNames = cinemaRepository.findAll().stream()
                .collect(Collectors.toMap(CinemaEntity::getId, CinemaEntity::getName, (a, b) -> a));
        Map<String, String> movieTitles = movieRepository.findAll().stream()
                .collect(Collectors.toMap(MovieEntity::getId, MovieEntity::getTitle, (a, b) -> a));

        return active.stream()
                .sorted(Comparator.comparing(ShowtimeEntity::getDate)
                        .thenComparing(ShowtimeEntity::getStartTime))
                .map(e -> toDto(e,
                        soldByShowtime.getOrDefault(e.getId(), Collections.emptyList()),
                        cinemaNames, movieTitles))
                .collect(Collectors.toList());
    }

    public Optional<ShowtimeDto> getById(String id) {
        if (id == null || id.trim().isEmpty()) {
            return Optional.empty();
        }
        return showtimeRepository.findById(id.trim()).map(e -> {
            List<String> dbSold = soldSeatRepository.findByShowtimeId(e.getId()).stream()
                    .map(SoldSeatEntity::getSeatKey).collect(Collectors.toList());
            Map<String, String> cinemaNames = cinemaRepository.findById(e.getCinemaId())
                    .map(c -> Collections.singletonMap(c.getId(), c.getName()))
                    .orElse(Collections.emptyMap());
            Map<String, String> movieTitles = movieRepository.findById(e.getMovieId())
                    .map(m -> Collections.singletonMap(m.getId(), m.getTitle()))
                    .orElse(Collections.emptyMap());
            return toDto(e, dbSold, cinemaNames, movieTitles);
        });
    }

    private List<ShowtimeEntity> filterActive(List<ShowtimeEntity> list) {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();
        return list.stream().filter(s -> {
            try {
                LocalDate d = LocalDate.parse(s.getDate());
                if (d.isAfter(today)) return true;
                if (d.isBefore(today)) return false;
                LocalTime t = LocalTime.parse(s.getStartTime(), TIME_FORMAT);
                return t.isAfter(now);
            } catch (RuntimeException e) {
                // 日期格式异常的数据不展示，避免整页 500
                return false;
            }
        }).collect(Collectors.toList());
    }

    private Map<String, List<String>> loadSoldSeats(List<ShowtimeEntity> list) {
        if (list.isEmpty()) return Collections.emptyMap();
        List<String> ids = list.stream().map(ShowtimeEntity::getId).collect(Collectors.toList());
        Map<String, List<String>> map = new HashMap<>();
        for (SoldSeatEntity s : soldSeatRepository.findByShowtimeIdIn(ids)) {
            map.computeIfAbsent(s.getShowtimeId(), k -> new ArrayList<>()).add(s.getSeatKey());
        }
        return map;
    }

    private ShowtimeDto toDto(ShowtimeEntity e, List<String> dbSold,
                              Map<String, String> cinemaNames, Map<String, String> movieTitles) {
        Set<String> soldSet = new LinkedHashSet<>(generateSeedSold(e.getId(), e.getSeatRows(), e.getSeatCols()));
        soldSet.addAll(dbSold);
        List<String> sold = new ArrayList<>(soldSet);
        int remain = e.getSeatRows() * e.getSeatCols() - sold.size();

        ShowtimeDto d = new ShowtimeDto();
        d.setId(e.getId());
        d.setMovieId(e.getMovieId());
        d.setCinemaId(e.getCinemaId());
        d.setDate(e.getDate());
        d.setStartTime(e.getStartTime());
        d.setHall(e.getHall());
        d.setLanguage(e.getLanguage());
        d.setPrice(e.getPrice());
        d.setSeatRows(e.getSeatRows());
        d.setSeatCols(e.getSeatCols());
        d.setSoldSeats(sold);
        d.setRemainLine("余" + Math.max(0, remain) + "座");
        d.setCinemaName(cinemaNames.get(e.getCinemaId()));
        d.setMovieTitle(movieTitles.get(e.getMovieId()));
        return d;
    }

    /** 以场次 id 为种子的伪随机占座，保证前后端 / 多次刷新看到的已售座位一致 */
    private Set<String> generateSeedSold(String id, int rows, int cols) {
        int total = rows * cols;
        if (total <= 0) return Collections.emptySet();
        int seed = Math.abs(id.hashCode());
        int count = (int) (total * (0.15 + (seed % 11) / 100.0));
        Set<String> sold = new LinkedHashSet<>();
        for (int i = 0; sold.size() < count && i < total * 3; i++) {
            int n = (seed + i * 17) % total;
            int row = n / cols;
            int col = (n % cols) + 1;
            sold.add(row + "-" + col);
        }
        return sold;
    }

    private static String trim(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
