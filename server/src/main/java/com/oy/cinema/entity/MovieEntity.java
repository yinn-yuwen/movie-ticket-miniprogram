package com.oy.cinema.entity;

import javax.persistence.*;

@Entity
@Table(name = "movies")
public class MovieEntity {
    @Id
    @Column(length = 32)
    private String id;

    @Column(nullable = false, length = 128)
    private String title;

    @Column(length = 512)
    private String cover;

    @Column(length = 256)
    private String types;

    @Column(length = 8)
    private String year;

    @Column(length = 32)
    private String region;

    private double rating;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "video_url", length = 512)
    private String videoUrl;

    @Column(length = 32)
    private String status;

    private Integer duration;

    private boolean banner;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCover() { return cover; }
    public void setCover(String cover) { this.cover = cover; }
    public String getTypes() { return types; }
    public void setTypes(String types) { this.types = types; }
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
    public boolean isBanner() { return banner; }
    public void setBanner(boolean banner) { this.banner = banner; }
}
