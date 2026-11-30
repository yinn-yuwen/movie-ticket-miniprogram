package com.oy.cinema.service;

import com.oy.cinema.dto.LoginRequest;
import com.oy.cinema.dto.LoginResponse;
import com.oy.cinema.entity.FavoriteEntity;
import com.oy.cinema.entity.FavoriteId;
import com.oy.cinema.entity.ReminderEntity;
import com.oy.cinema.entity.ReminderId;
import com.oy.cinema.entity.UserEntity;
import com.oy.cinema.repository.FavoriteRepository;
import com.oy.cinema.repository.ReminderRepository;
import com.oy.cinema.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    private static final int MAX_OPEN_ID_LENGTH = 64;
    private static final int MAX_NICK_NAME_LENGTH = 64;

    private final UserRepository userRepository;
    private final FavoriteRepository favoriteRepository;
    private final ReminderRepository reminderRepository;

    public UserService(UserRepository userRepository, FavoriteRepository favoriteRepository,
                       ReminderRepository reminderRepository) {
        this.userRepository = userRepository;
        this.favoriteRepository = favoriteRepository;
        this.reminderRepository = reminderRepository;
    }

    /**
     * 登录（不存在则注册）。
     * 同一 openId 永远对应同一个用户，因此退出后重新登录仍能看到历史订单与收藏。
     */
    @Transactional
    public LoginResponse login(LoginRequest req) {
        if (req == null) {
            throw new IllegalArgumentException("登录参数不能为空");
        }
        String openId = resolveOpenId(req);
        UserEntity user = userRepository.findByOpenId(openId).orElseGet(() -> {
            UserEntity u = new UserEntity();
            u.setOpenId(openId);
            return userRepository.save(u);
        });

        String nickName = trimToNull(req.getNickName());
        if (nickName != null) {
            user.setNickName(truncate(nickName, MAX_NICK_NAME_LENGTH));
        }
        String avatarUrl = trimToNull(req.getAvatarUrl());
        if (avatarUrl != null) {
            user.setAvatarUrl(truncate(avatarUrl, 512));
        }
        userRepository.save(user);

        LoginResponse res = new LoginResponse();
        res.setUserId(user.getId());
        res.setOpenId(user.getOpenId());
        res.setNickName(user.getNickName());
        res.setAvatarUrl(user.getAvatarUrl());
        return res;
    }

    public List<String> listFavoriteMovieIds(Long userId) {
        requireUser(userId);
        return favoriteRepository.findByUserId(userId).stream()
                .map(FavoriteEntity::getMovieId).collect(Collectors.toList());
    }

    @Transactional
    public boolean toggleFavorite(Long userId, String movieId) {
        requireUser(userId);
        String mid = requireMovieId(movieId);
        if (favoriteRepository.existsByUserIdAndMovieId(userId, mid)) {
            favoriteRepository.deleteById(new FavoriteId(userId, mid));
            return false;
        }
        FavoriteEntity f = new FavoriteEntity();
        f.setUserId(userId);
        f.setMovieId(mid);
        favoriteRepository.save(f);
        return true;
    }

    public List<String> listRemindMovieIds(Long userId) {
        requireUser(userId);
        return reminderRepository.findByUserId(userId).stream()
                .map(ReminderEntity::getMovieId).collect(Collectors.toList());
    }

    @Transactional
    public boolean toggleRemind(Long userId, String movieId) {
        requireUser(userId);
        String mid = requireMovieId(movieId);
        if (reminderRepository.existsByUserIdAndMovieId(userId, mid)) {
            reminderRepository.deleteById(new ReminderId(userId, mid));
            return false;
        }
        ReminderEntity r = new ReminderEntity();
        r.setUserId(userId);
        r.setMovieId(mid);
        reminderRepository.save(r);
        return true;
    }

    private void requireUser(Long userId) {
        if (userId == null || userId <= 0) {
            throw new IllegalArgumentException("userId 不合法");
        }
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("用户不存在，请重新登录");
        }
    }

    private String requireMovieId(String movieId) {
        String mid = trimToNull(movieId);
        if (mid == null) {
            throw new IllegalArgumentException("movieId 不能为空");
        }
        return mid;
    }

    private String resolveOpenId(LoginRequest req) {
        String custom = trimToNull(req.getOpenId());
        if (custom != null) {
            return truncate(custom, MAX_OPEN_ID_LENGTH);
        }
        String code = trimToNull(req.getCode());
        return truncate("oy-" + (code == null ? "guest" : code), MAX_OPEN_ID_LENGTH);
    }

    private static String trimToNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }

    private static String truncate(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max);
    }
}
