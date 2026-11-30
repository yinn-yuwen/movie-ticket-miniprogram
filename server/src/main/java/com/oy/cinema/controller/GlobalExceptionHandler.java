package com.oy.cinema.controller;

import com.oy.cinema.dto.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * 统一异常出口：前端只关心 { code, message, data }，
 * 避免把 SQL / 堆栈信息直接暴露给小程序。
 */
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class})
    public ApiResponse<Void> handleBusiness(RuntimeException e) {
        log.info("业务校验未通过: {}", e.getMessage());
        return ApiResponse.fail(defaultMessage(e.getMessage(), "请求参数不合法"));
    }

    @ExceptionHandler({MissingServletRequestParameterException.class,
            MethodArgumentTypeMismatchException.class,
            HttpMessageNotReadableException.class})
    public ApiResponse<Void> handleBadRequest(Exception e) {
        log.info("请求格式错误: {}", e.getMessage());
        return ApiResponse.fail("请求参数缺失或格式错误");
    }

    @ExceptionHandler(Exception.class)
    public ApiResponse<Void> handleUnexpected(Exception e) {
        log.error("服务端异常", e);
        return ApiResponse.fail("服务器开小差了，请稍后再试");
    }

    private static String defaultMessage(String message, String fallback) {
        return message == null || message.trim().isEmpty() ? fallback : message;
    }
}
