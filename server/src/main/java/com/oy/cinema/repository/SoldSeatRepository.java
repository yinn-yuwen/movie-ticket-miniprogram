package com.oy.cinema.repository;

import com.oy.cinema.entity.SoldSeatEntity;
import com.oy.cinema.entity.SoldSeatId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface SoldSeatRepository extends JpaRepository<SoldSeatEntity, SoldSeatId> {
    List<SoldSeatEntity> findByShowtimeId(String showtimeId);

    /** 批量查已售座位，避免场次列表 N+1 查询 */
    List<SoldSeatEntity> findByShowtimeIdIn(Collection<String> showtimeIds);

    boolean existsByShowtimeIdAndSeatKey(String showtimeId, String seatKey);
}
