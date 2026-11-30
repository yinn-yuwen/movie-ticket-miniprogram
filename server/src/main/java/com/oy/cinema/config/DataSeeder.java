package com.oy.cinema.config;

import com.oy.cinema.entity.CinemaEntity;
import com.oy.cinema.entity.CommentEntity;
import com.oy.cinema.entity.MovieEntity;
import com.oy.cinema.entity.ShowtimeEntity;
import com.oy.cinema.repository.CinemaRepository;
import com.oy.cinema.repository.CommentRepository;
import com.oy.cinema.repository.MovieRepository;
import com.oy.cinema.repository.ShowtimeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * 演示数据初始化。
 *
 * <p>全部按主键做「存在则跳过」的幂等写入，因此：</p>
 * <ul>
 *   <li>首次启动会建好影院 / 影片 / 评论 / 近三天场次；</li>
 *   <li>之后每次启动都会补充当天起三天的新场次，演示数据不会隔天失效；</li>
 *   <li>手工在数据库里改过的数据不会被覆盖。</li>
 * </ul>
 */
@Component
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String DEMO_VIDEO =
            "https://sf1-cdn-tos.huoshanstatic.com/obj/media-fe/xgplayer_doc_video/mp4/xgplayer-demo-360p.mp4";
    private static final String[] SCHEDULE_CINEMA_IDS = {"c1", "c2", "c3"};
    private static final String[] TIME_SLOTS = {"10:30", "14:00", "19:30", "21:45"};
    private static final String[] HALLS = {"1号厅", "3号厅 IMAX", "5号厅", "2号厅 杜比"};
    private static final int[] PRICES = {35, 55, 38, 48};
    private static final String[] LANGUAGES = {"国语", "英语", "原声"};

    private final MovieRepository movieRepository;
    private final CinemaRepository cinemaRepository;
    private final ShowtimeRepository showtimeRepository;
    private final CommentRepository commentRepository;

    public DataSeeder(MovieRepository movieRepository, CinemaRepository cinemaRepository,
                      ShowtimeRepository showtimeRepository, CommentRepository commentRepository) {
        this.movieRepository = movieRepository;
        this.cinemaRepository = cinemaRepository;
        this.showtimeRepository = showtimeRepository;
        this.commentRepository = commentRepository;
    }

    @Override
    public void run(String... args) {
        int addedCinemas = seedCinemas();
        int addedMovies = seedMovies();
        int addedShowtimes = seedShowtimes();
        int addedComments = seedComments();
        log.info("种子数据检查完成：影院 +{}，影片 +{}，场次 +{}，评论 +{}",
                addedCinemas, addedMovies, addedShowtimes, addedComments);
    }

    private int seedCinemas() {
        int added = 0;
        added += saveCinema("c1", "万达影城 CBD店", "北京市朝阳区建国路93号万达广场", 39.908823, 116.477429, "010-12345601");
        added += saveCinema("c2", "博纳国际影城 悠唐店", "北京市朝阳区三丰北里3号悠唐广场", 39.921489, 116.443352, "010-12345602");
        added += saveCinema("c3", "UME国际影城 华星店", "北京市朝阳区建国路93号", 39.912156, 116.468721, "010-12345603");
        added += saveCinema("c4", "金逸影城 西单店", "北京市西城区西单北大街131号", 39.913818, 116.374767, "010-12345604");
        added += saveCinema("c5", "保利国际影城 天安门店", "北京市东城区东长安街1号", 39.904989, 116.397477, "010-12345605");
        added += saveCinema("c6", "首都电影院 西单店", "北京市西城区西单北大街109号", 39.912934, 116.373682, "010-12345606");
        added += saveCinema("c7", "CGV影城 颐堤港店", "北京市朝阳区酒仙桥路18号颐堤港", 39.969421, 116.491234, "010-12345607");
        added += saveCinema("c8", "橙天嘉禾影城 三里屯店", "北京市朝阳区三里屯路19号", 39.936321, 116.454521, "010-12345608");
        added += saveCinema("c9", "星美国际影城 永旺店", "北京市丰台区丰葆路88号", 39.823412, 116.312876, "010-12345609");
        added += saveCinema("c10", "大地影院 中关村店", "北京市海淀区中关村大街15号", 39.983421, 116.315678, "010-12345610");
        return added;
    }

    private int saveCinema(String id, String name, String addr, double lat, double lng, String phone) {
        if (cinemaRepository.existsById(id)) return 0;
        CinemaEntity c = new CinemaEntity();
        c.setId(id);
        c.setName(name);
        c.setAddress(addr);
        c.setLatitude(lat);
        c.setLongitude(lng);
        c.setPhone(phone);
        cinemaRepository.save(c);
        return 1;
    }

    private int seedMovies() {
        int added = 0;
        added += saveMovie("1", "星际归途", "mv1", "sci-fi,action", "2024", "中国", 9.1,
                "人类远征队迷失在星系边缘，唯一返航信号指向一颗废弃行星。队长带领小队穿越沙暴与遗迹，揭开文明湮灭的真相，并在倒计时内抉择是否点燃回家的引擎。",
                "now_showing", 128, true);
        added += saveMovie("2", "胡同里的夏天", "mv2", "romance,comedy", "2023", "中国", 8.4,
                "北漂青年租下胡同小院，与房东奶奶、邻居琴行女孩度过一夏。蝉鸣、西瓜与旧吉他串起成长与和解，笑泪交织的都市小品。",
                "now_showing", 105, true);
        added += saveMovie("3", "暗线", "mv3", "mystery,action", "2024", "韩国", 8.9,
                "一桩看似普通的失踪案牵出多年前的卧底名单。刑警在黑白两道之间行走，每一步都可能成为最后一棋。",
                "now_showing", 118, true);
        added += saveMovie("4", "像素英雄", "mv4", "animation,comedy", "2023", "美国", 8.2,
                "街机厅里的老游戏突然活过来，像素角色闯入现实世界。少年与 8 位英雄联手，阻止反派把城市刷成「Game Over」。",
                "now_showing", 95, false);
        added += saveMovie("5", "北风律师", "mv5", "mystery,romance", "2022", "日本", 8.6,
                "冷面律师接手一桩离婚反诉，却发现当事人与十年前的旧案有关。法庭内外双线叙事，真相在最后一次庭审揭晓。",
                "coming_soon", 112, false);
        added += saveMovie("6", "极速黎明", "mv6", "action,sci-fi", "2024", "英国", 7.9,
                "未来都市夜间非法赛车盛行，主角为赎回被绑架的妹妹，必须在黎明前赢下三场生死赛。引擎声里是人性的油门。",
                "now_showing", 102, false);
        added += saveMovie("7", "你好，陌生人", "mv7", "comedy,romance", "2023", "中国", 8.0,
                "拼车软件把两个完全相反的人锁在同一车厢，从互怼到互救，一路笑料与温情。公路片结构，城市夜景作底。",
                "coming_soon", 98, false);
        added += saveMovie("8", "深海之门", "mv8", "sci-fi,mystery", "2021", "加拿大", 8.3,
                "科考队在海底发现异常磁场门体，穿越后进入平行时间线。科学伦理与生存恐惧在密闭舱压中升级。",
                "coming_soon", 115, false);
        added += saveMovie("9", "小镇棋王", "mv9", "mystery,comedy", "2022", "中国", 8.5,
                "退休棋手回到南方小镇，被卷入一场地下棋赌局。棋盘上的每一步都对应现实中的恩怨与救赎。",
                "coming_soon", 108, false);
        added += saveMovie("10", "月光奏鸣曲", "mv10", "romance,animation", "2020", "法国", 8.7,
                "手绘动画讲述钢琴少年与耳聋女孩通过乐谱纸笔交流，在战争阴影下守护一间小小音乐厅。",
                "coming_soon", 92, false);
        added += saveMovie("11", "裂谷行动", "mv11", "action,mystery", "2024", "中国", 8.1,
                "边境裂谷地带走私猖獗，特警小队渗透卧底。身份暴露一刻，信任与命令发生冲突。",
                "now_showing", 110, false);
        added += saveMovie("12", "婚礼大作战", "mv12", "comedy,romance", "2023", "中国", 7.6,
                "两对新人订错同一天同一酒店，策划团队被迫合并，闹剧不断却促成真爱的二次确认。",
                "presale", 100, false);
        added += saveMovie("13", "量子情书", "mv13", "sci-fi,romance", "2024", "美国", 8.8,
                "物理学家发现可向过去发送有限字符的量子信道，他用尽额度给年轻时的爱人写下最后一封情书。",
                "now_showing", 125, false);
        added += saveMovie("14", "雾都追凶", "mv14", "mystery,action", "2019", "英国", 8.4,
                "维多利亚时代伦敦浓雾中连环命案频发，记者与警探搭档追查，真凶藏在报业与贵族的夹缝。",
                "now_showing", 122, false);
        added += saveMovie("15", "森林之灵", "mv15", "animation,sci-fi", "2022", "日本", 8.9,
                "近未来森林生态崩溃，少年与 AI 守护灵踏上迁徙之旅，寻找传说中最后一片原生林。",
                "now_showing", 99, false);
        return added;
    }

    private int saveMovie(String id, String title, String seed, String types, String year, String region,
                          double rating, String summary, String status, int duration, boolean banner) {
        if (movieRepository.existsById(id)) return 0;
        MovieEntity m = new MovieEntity();
        m.setId(id);
        m.setTitle(title);
        m.setCover("https://picsum.photos/seed/" + seed + "/300/450");
        m.setTypes(types);
        m.setYear(year);
        m.setRegion(region);
        m.setRating(rating);
        m.setSummary(summary);
        m.setVideoUrl(DEMO_VIDEO);
        m.setStatus(status);
        m.setDuration(duration);
        m.setBanner(banner);
        movieRepository.save(m);
        return 1;
    }

    private int seedShowtimes() {
        int added = 0;
        LocalDate today = LocalDate.now();
        // 一次取出已有场次 id，避免逐个 existsById 造成几百次查询
        java.util.Set<String> existing = showtimeRepository.findAll().stream()
                .map(ShowtimeEntity::getId)
                .collect(java.util.stream.Collectors.toSet());
        for (MovieEntity movie : movieRepository.findAll()) {
            if (!"now_showing".equals(movie.getStatus()) && !"presale".equals(movie.getStatus())) {
                continue;
            }
            for (int d = 0; d < 3; d++) {
                String date = today.plusDays(d).format(DateTimeFormatter.ISO_LOCAL_DATE);
                for (int ci = 0; ci < SCHEDULE_CINEMA_IDS.length; ci++) {
                    for (int ti = 0; ti < TIME_SLOTS.length; ti++) {
                        String id = "st-" + movie.getId() + "-" + SCHEDULE_CINEMA_IDS[ci] + "-" + date
                                + "-" + TIME_SLOTS[ti].replace(":", "");
                        if (existing.contains(id)) {
                            continue;
                        }
                        ShowtimeEntity st = new ShowtimeEntity();
                        st.setId(id);
                        st.setMovieId(movie.getId());
                        st.setCinemaId(SCHEDULE_CINEMA_IDS[ci]);
                        st.setDate(date);
                        st.setStartTime(TIME_SLOTS[ti]);
                        st.setHall(HALLS[(ci + ti) % HALLS.length]);
                        st.setLanguage(LANGUAGES[(ci + ti) % LANGUAGES.length]);
                        st.setPrice(PRICES[(ci + ti) % PRICES.length]);
                        st.setSeatRows(8);
                        st.setSeatCols(10);
                        showtimeRepository.save(st);
                        added++;
                    }
                }
            }
        }
        return added;
    }

    private int seedComments() {
        if (commentRepository.count() > 0) {
            return 0;
        }
        int added = 0;
        added += saveComment("1", "影迷A", "特效场面很稳，结尾有回味。");
        added += saveComment("2", "路人乙", "治愈系，适合周末看。");
        added += saveComment("4", "ACG迷", "梗密度高，彩蛋党狂喜。");
        return added;
    }

    private int saveComment(String movieId, String author, String content) {
        CommentEntity c = new CommentEntity();
        c.setUserId(0L);
        c.setMovieId(movieId);
        c.setAuthor(author);
        c.setContent(content);
        commentRepository.save(c);
        return 1;
    }
}
