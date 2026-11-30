package com.oy.cinema;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/**
 * 接口集成测试：使用 H2 内存库跑真实 Spring 上下文与 DataSeeder，
 * 覆盖登录、影片、场次、下单、评论、收藏等主流程，不依赖本机 MySQL。
 */
@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper om;

    @Test
    void healthAndMoviesAreAvailable() throws Exception {
        JsonNode health = getApi("/api/health");
        assertThat(health.path("code").asInt()).isZero();
        assertThat(health.path("data").asText()).isEqualTo("ok");

        JsonNode movies = getApi("/api/movies");
        assertThat(movies.path("code").asInt()).isZero();
        assertThat(movies.path("data").size()).isEqualTo(15);

        JsonNode nowShowing = getApi("/api/movies?status=now_showing");
        assertThat(nowShowing.path("data").size()).isGreaterThan(0);
        assertThat(nowShowing.path("data").get(0).path("status").asText()).isEqualTo("now_showing");

        JsonNode banners = getApi("/api/movies/banners");
        assertThat(banners.path("data").size()).isEqualTo(3);

        JsonNode detail = getApi("/api/movies/1");
        assertThat(detail.path("data").path("title").asText()).isEqualTo("星际归途");
        assertThat(detail.path("data").path("types").size()).isEqualTo(2);

        JsonNode missing = getApi("/api/movies/does-not-exist");
        assertThat(missing.path("code").asInt()).isEqualTo(1);
    }

    @Test
    void loginWithSameOpenIdReturnsSameUser() throws Exception {
        String openId = "test-" + UUID.randomUUID();
        JsonNode first = postJson("/api/auth/login", loginBody(openId, "小明", "https://a/1.png"));
        assertThat(first.path("code").asInt()).isZero();
        long firstUserId = first.path("data").path("userId").asLong();
        assertThat(firstUserId).isPositive();
        assertThat(first.path("data").path("nickName").asText()).isEqualTo("小明");

        JsonNode second = postJson("/api/auth/login", loginBody(openId, "小明改名", "https://a/2.png"));
        assertThat(second.path("data").path("userId").asLong()).isEqualTo(firstUserId);
        assertThat(second.path("data").path("nickName").asText()).isEqualTo("小明改名");
    }

    @Test
    void orderFlowPersistsSeatsAndRejectsDuplicates() throws Exception {
        long userId = login("order-" + UUID.randomUUID());
        JsonNode showtime = firstShowtime("1");
        String showtimeId = showtime.path("id").asText();
        int price = showtime.path("price").asInt();
        List<String> seats = pickFreeSeats(showtime.path("soldSeats"), 2);
        assertThat(seats).hasSize(2);

        JsonNode created = postJson("/api/orders", orderBody(userId, showtimeId, seats));
        assertThat(created.path("code").asInt()).isZero();
        JsonNode order = created.path("data");
        assertThat(order.path("totalPrice").asInt()).isEqualTo(price * 2);
        assertThat(order.path("statusLabel").asText()).isEqualTo("已支付");
        assertThat(order.path("seatsLine").asText()).isNotEmpty();
        assertThat(order.path("movieTitle").asText()).isEqualTo("星际归途");

        JsonNode list = getApi("/api/orders?userId=" + userId);
        assertThat(list.path("data").size()).isEqualTo(1);
        assertThat(list.path("data").get(0).path("id").asText()).isEqualTo(order.path("id").asText());

        JsonNode duplicated = postJson("/api/orders", orderBody(userId, showtimeId, seats));
        assertThat(duplicated.path("code").asInt()).isEqualTo(1);
        assertThat(duplicated.path("message").asText()).contains("已被占用");

        // 同一场次的座位在座位图中应变为已售
        JsonNode after = getApi("/api/showtimes/" + showtimeId);
        List<String> sold = new ArrayList<>();
        after.path("data").path("soldSeats").forEach(n -> sold.add(n.asText()));
        assertThat(sold).containsAll(seats);
    }

    @Test
    void orderValidationRejectsInvalidRequests() throws Exception {
        long userId = login("invalid-" + UUID.randomUUID());
        JsonNode showtime = firstShowtime("2");
        String showtimeId = showtime.path("id").asText();
        List<String> free = pickFreeSeats(showtime.path("soldSeats"), 5);

        JsonNode tooMany = postJson("/api/orders", orderBody(userId, showtimeId, free));
        assertThat(tooMany.path("code").asInt()).isEqualTo(1);
        assertThat(tooMany.path("message").asText()).contains("最多");

        List<String> badSeat = new ArrayList<>();
        badSeat.add("abc");
        JsonNode malformed = postJson("/api/orders", orderBody(userId, showtimeId, badSeat));
        assertThat(malformed.path("code").asInt()).isEqualTo(1);

        JsonNode noSuchShowtime = postJson("/api/orders",
                orderBody(userId, "st-not-exists", java.util.Collections.singletonList("0-1")));
        assertThat(noSuchShowtime.path("code").asInt()).isEqualTo(1);
        assertThat(noSuchShowtime.path("message").asText()).contains("场次不存在");

        JsonNode noSuchUser = postJson("/api/orders",
                orderBody(999999L, showtimeId, java.util.Collections.singletonList("0-1")));
        assertThat(noSuchUser.path("code").asInt()).isEqualTo(1);
        assertThat(noSuchUser.path("message").asText()).contains("用户不存在");

        JsonNode missingUserId = getApi("/api/orders");
        assertThat(missingUserId.path("code").asInt()).isEqualTo(1);
    }

    @Test
    void commentRequiresContentWithinLimitAndShowsUp() throws Exception {
        long userId = login("comment-" + UUID.randomUUID());
        StringBuilder tooLong = new StringBuilder();
        for (int i = 0; i < 301; i++) tooLong.append('好');
        Map<String, Object> overLimit = new HashMap<>();
        overLimit.put("userId", userId);
        overLimit.put("author", "测试用户");
        overLimit.put("content", tooLong.toString());
        JsonNode rejected = postJson("/api/movies/3/comments", om.writeValueAsString(overLimit));
        assertThat(rejected.path("code").asInt()).isEqualTo(1);
        assertThat(rejected.path("message").asText()).contains("300");

        String content = "这条评论来自集成测试 " + UUID.randomUUID();
        Map<String, Object> body = new HashMap<>();
        body.put("userId", userId);
        body.put("author", "测试用户");
        body.put("content", content);
        JsonNode accepted = postJson("/api/movies/3/comments", om.writeValueAsString(body));
        assertThat(accepted.path("code").asInt()).isZero();

        JsonNode list = getApi("/api/movies/3/comments");
        List<String> contents = new ArrayList<>();
        list.path("data").forEach(n -> contents.add(n.path("content").asText()));
        assertThat(contents).contains(content);
    }

    @Test
    void favoriteAndReminderToggle() throws Exception {
        long userId = login("fav-" + UUID.randomUUID());

        JsonNode on = postJson("/api/users/" + userId + "/favorites/7/toggle", "");
        assertThat(on.path("code").asInt()).isZero();
        assertThat(on.path("data").path("on").asBoolean()).isTrue();

        JsonNode ids = getApi("/api/users/" + userId + "/favorites");
        assertThat(ids.path("data").size()).isEqualTo(1);
        assertThat(ids.path("data").get(0).asText()).isEqualTo("7");

        JsonNode off = postJson("/api/users/" + userId + "/favorites/7/toggle", "");
        assertThat(off.path("data").path("on").asBoolean()).isFalse();
        assertThat(getApi("/api/users/" + userId + "/favorites").path("data").size()).isZero();

        JsonNode remindOn = postJson("/api/users/" + userId + "/reminders/5/toggle", "");
        assertThat(remindOn.path("data").path("on").asBoolean()).isTrue();
        assertThat(getApi("/api/users/" + userId + "/reminders").path("data").get(0).asText())
                .isEqualTo("5");
    }

    // ---------- helpers ----------

    private JsonNode getApi(String url) throws Exception {
        return perform(get(url));
    }

    private JsonNode postJson(String url, String json) throws Exception {
        return perform(post(url).contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private JsonNode perform(MockHttpServletRequestBuilder builder) throws Exception {
        MvcResult result = mvc.perform(builder).andReturn();
        String body = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        return om.readTree(body);
    }

    private String loginBody(String openId, String nickName, String avatarUrl) throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("openId", openId);
        body.put("code", "code-" + openId);
        body.put("nickName", nickName);
        body.put("avatarUrl", avatarUrl);
        return om.writeValueAsString(body);
    }

    private long login(String openId) throws Exception {
        JsonNode res = postJson("/api/auth/login", loginBody(openId, "测试用户", "https://a/x.png"));
        assertThat(res.path("code").asInt()).isZero();
        return res.path("data").path("userId").asLong();
    }

    private JsonNode firstShowtime(String movieId) throws Exception {
        JsonNode res = getApi("/api/showtimes?movieId=" + movieId);
        assertThat(res.path("code").asInt()).isZero();
        assertThat(res.path("data").size()).isGreaterThan(0);
        return res.path("data").get(0);
    }

    private String orderBody(long userId, String showtimeId, List<String> seats) throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("userId", userId);
        body.put("showtimeId", showtimeId);
        body.put("seats", seats);
        return om.writeValueAsString(body);
    }

    /** 从已售座位里挑出 count 个空位 */
    private List<String> pickFreeSeats(JsonNode soldSeats, int count) {
        Set<String> sold = new HashSet<>();
        soldSeats.forEach(n -> sold.add(n.asText()));
        List<String> free = new ArrayList<>();
        for (int row = 0; row < 8 && free.size() < count; row++) {
            for (int col = 1; col <= 10 && free.size() < count; col++) {
                String key = row + "-" + col;
                if (!sold.contains(key)) free.add(key);
            }
        }
        return free;
    }
}
