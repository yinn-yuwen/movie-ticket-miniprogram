package com.oy.cinema.dto;

import java.util.List;

public class MovieDto {
    private String id;
    private String title;
    private String cover;
    private List<String> types;
    private String year;
    private String region;
    private double rating;
    private String summary;
    private String videoUrl;
    private String status;
    private Integer duration;
    private Boolean banner;
    private List<CommentDto> initialComments;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCover() { return cover; }
    public void setCover(String cover) { this.cover = cover; }
    public List<String> getTypes() { return types; }
    public void setTypes(List<String> types) { this.types = types; }
    public String getYear() { return year; }
    public void setYear(String year) { this.year = year; }
    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }
    public Boolean getBanner() { return banner; }
    public void setBanner(Boolean banner) { this.banner = banner; }
    public List<CommentDto> getInitialComments() { return initialComments; }
    public void setInitialComments(List<CommentDto> initialComments) { this.initialComments = initialComments; }
}
