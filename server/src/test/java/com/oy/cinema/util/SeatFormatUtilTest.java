package com.oy.cinema.util;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.Collections;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 座位格式工具的单测：订单、座位图、订单详情都依赖这里的格式约定。
 */
class SeatFormatUtilTest {

    @Test
    void joinAndSplitSeatsRoundTrip() {
        String joined = SeatFormatUtil.joinSeats(Arrays.asList("0-1", "3-5"));
        assertThat(joined).isEqualTo("0-1,3-5");
        assertThat(SeatFormatUtil.splitSeats(joined)).containsExactly("0-1", "3-5");
    }

    @Test
    void splitSeatsHandlesBlankInput() {
        assertThat(SeatFormatUtil.splitSeats(null)).isEmpty();
        assertThat(SeatFormatUtil.splitSeats("")).isEmpty();
        assertThat(SeatFormatUtil.splitSeats(" , ,")).isEmpty();
    }

    @Test
    void formatSeatDisplayUsesRowLetters() {
        assertThat(SeatFormatUtil.formatSeatDisplay("0-1")).isEqualTo("A排1座");
        // 行标签跳过易混淆的 I、O：0..7 为 A..H，8 为 J，9 为 K
        assertThat(SeatFormatUtil.formatSeatDisplay("9-10")).isEqualTo("K排10座");
        // 超过 24 行时退化为数字行号
        assertThat(SeatFormatUtil.formatSeatDisplay("25-1")).isEqualTo("26排1座");
    }

    @Test
    void formatSeatDisplayKeepsInvalidKey() {
        assertThat(SeatFormatUtil.formatSeatDisplay("oops")).isEqualTo("oops");
    }

    @Test
    void formatSeatsLineJoinsWithChineseComma() {
        assertThat(SeatFormatUtil.formatSeatsLine("0-1,1-2")).isEqualTo("A排1座、B排2座");
        assertThat(SeatFormatUtil.formatSeatsLine(null)).isEqualTo("");
        assertThat(SeatFormatUtil.formatSeatsLine("")).isEqualTo("");
        assertThat(SeatFormatUtil.splitSeats("0-1")).containsExactly("0-1");
        assertThat(SeatFormatUtil.splitSeats(" ")).isEqualTo(Collections.emptyList());
    }
}
