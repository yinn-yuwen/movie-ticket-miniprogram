-- ============================================================
-- 影院购票小程序 数据库结构（MySQL 8+）
--
-- 说明：
-- 1. 正常启动不需要手工执行本文件，Spring JPA（ddl-auto=update）会自动建表；
-- 2. 本文件用于交作业时展示表结构，或需要手工建库的场景：
--      mysql -uroot -p < schema.sql
-- 3. 字段与 server/src/main/java/com/oy/cinema/entity/*.java 一一对应。
-- ============================================================

CREATE DATABASE IF NOT EXISTS oy_cinema
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE oy_cinema;

-- 用户（演示版以小程序端生成的 openId 标识账号）
CREATE TABLE IF NOT EXISTS users (
  id         BIGINT       NOT NULL AUTO_INCREMENT,
  open_id    VARCHAR(64)  NOT NULL,
  nick_name  VARCHAR(64)  DEFAULT NULL,
  avatar_url VARCHAR(512) DEFAULT NULL,
  created_at DATETIME     DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_open_id (open_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 影片
CREATE TABLE IF NOT EXISTS movies (
  id        VARCHAR(32)  NOT NULL,
  title     VARCHAR(128) NOT NULL,
  cover     VARCHAR(512) DEFAULT NULL,
  types     VARCHAR(256) DEFAULT NULL COMMENT '类型 key，逗号分隔，如 sci-fi,action',
  year      VARCHAR(8)   DEFAULT NULL,
  region    VARCHAR(32)  DEFAULT NULL,
  rating    DOUBLE       NOT NULL DEFAULT 0,
  summary   TEXT,
  video_url VARCHAR(512) DEFAULT NULL,
  status    VARCHAR(32)  DEFAULT NULL COMMENT 'now_showing / presale / coming_soon',
  duration  INT          DEFAULT NULL COMMENT '片长（分钟）',
  banner    TINYINT(1)   NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_movies_status (status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 影院
CREATE TABLE IF NOT EXISTS cinemas (
  id        VARCHAR(32)  NOT NULL,
  name      VARCHAR(128) NOT NULL,
  address   VARCHAR(256) DEFAULT NULL,
  latitude  DOUBLE       NOT NULL DEFAULT 0,
  longitude DOUBLE       NOT NULL DEFAULT 0,
  phone     VARCHAR(32)  DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 场次
CREATE TABLE IF NOT EXISTS showtimes (
  id         VARCHAR(64) NOT NULL,
  movie_id   VARCHAR(32) DEFAULT NULL,
  cinema_id  VARCHAR(32) DEFAULT NULL,
  date       VARCHAR(16) DEFAULT NULL COMMENT 'yyyy-MM-dd',
  start_time VARCHAR(8)  DEFAULT NULL COMMENT 'HH:mm',
  hall       VARCHAR(64) DEFAULT NULL,
  language   VARCHAR(16) DEFAULT NULL,
  price      INT         NOT NULL DEFAULT 0,
  seat_rows  INT         NOT NULL DEFAULT 0,
  seat_cols  INT         NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_showtimes_movie (movie_id),
  KEY idx_showtimes_cinema (cinema_id),
  KEY idx_showtimes_date (date)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 已售座位（showtime_id + seat_key 联合主键，天然防重复售出）
CREATE TABLE IF NOT EXISTS sold_seats (
  showtime_id VARCHAR(64) NOT NULL,
  seat_key    VARCHAR(16) NOT NULL COMMENT '行-列，如 3-5',
  PRIMARY KEY (showtime_id, seat_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 订单
CREATE TABLE IF NOT EXISTS orders (
  id          VARCHAR(64) NOT NULL,
  user_id     BIGINT      DEFAULT NULL,
  movie_id    VARCHAR(32) DEFAULT NULL,
  cinema_id   VARCHAR(32) DEFAULT NULL,
  showtime_id VARCHAR(64) DEFAULT NULL,
  seats       TEXT COMMENT '逗号分隔座位 key',
  total_price INT         NOT NULL DEFAULT 0,
  status      VARCHAR(16) DEFAULT NULL COMMENT 'pending / paid / cancelled',
  created_at  DATETIME    DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_orders_user (user_id, created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 评论
CREATE TABLE IF NOT EXISTS comments (
  id         BIGINT      NOT NULL AUTO_INCREMENT,
  user_id    BIGINT      DEFAULT NULL,
  movie_id   VARCHAR(32) DEFAULT NULL,
  author     VARCHAR(64) DEFAULT NULL,
  content    TEXT,
  created_at DATETIME    DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_comments_movie (movie_id, created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 收藏
CREATE TABLE IF NOT EXISTS favorites (
  user_id  BIGINT      NOT NULL,
  movie_id VARCHAR(32) NOT NULL,
  PRIMARY KEY (user_id, movie_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 上映提醒
CREATE TABLE IF NOT EXISTS reminders (
  user_id  BIGINT      NOT NULL,
  movie_id VARCHAR(32) NOT NULL,
  PRIMARY KEY (user_id, movie_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
