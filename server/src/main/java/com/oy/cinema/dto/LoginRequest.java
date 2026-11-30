package com.oy.cinema.dto;

/**
 * 登录请求。
 *
 * <p>演示版不接微信 code2Session（需要 appId/secret 与公网回调），
 * 由小程序端生成一个稳定的本地 openId 传上来标识账号；
 * 未传 openId 时退化为用 wx.login 的 code 派生，行为与旧版一致。</p>
 */
public class LoginRequest {
    private String code;
    /** 稳定账号标识（小程序本地生成），可选 */
    private String openId;
    private String nickName;
    private String avatarUrl;

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getOpenId() { return openId; }
    public void setOpenId(String openId) { this.openId = openId; }
    public String getNickName() { return nickName; }
    public void setNickName(String nickName) { this.nickName = nickName; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
}
