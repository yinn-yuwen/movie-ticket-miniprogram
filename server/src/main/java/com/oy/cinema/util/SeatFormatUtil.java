package com.oy.cinema.util;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public final class SeatFormatUtil {
    private static final String ROW_LABELS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

    private SeatFormatUtil() {}

    public static String joinSeats(List<String> seats) {
        return String.join(",", seats);
    }

    public static List<String> splitSeats(String raw) {
        if (raw == null || raw.trim().isEmpty()) return Collections.emptyList();
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public static String formatSeatDisplay(String key) {
        String[] p = key.split("-");
        if (p.length != 2) return key;
        int row = Integer.parseInt(p[0]);
        int col = Integer.parseInt(p[1]);
        String label = row < ROW_LABELS.length() ? String.valueOf(ROW_LABELS.charAt(row)) : String.valueOf(row + 1);
        return label + "\u6392" + col + "\u5ea7";
    }

    public static String formatSeatsLine(String raw) {
        return splitSeats(raw).stream()
                .map(SeatFormatUtil::formatSeatDisplay)
                .collect(Collectors.joining("\u3001"));
    }
}
