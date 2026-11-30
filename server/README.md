# 影院小程序 Java 后端

Spring Boot 2.7 + Spring Data JPA + MySQL，为微信小程序提供 REST API。
返回体统一为 `{ code, message, data }`（`code=0` 成功）。

## 1. 环境要求

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| JDK | 8 或 11 | `pom.xml` 按 Java 8 编译，11 也能正常运行 |
| MySQL | 8.x | 需要先启动服务（`net start mysql`） |
| Maven | 3.6+ | 可选，`run.bat` 会自动下载便携版 |

> MySQL 5.7 理论可用但未验证；MySQL 9.x 驱动兼容性未验证，推荐 8.x。

## 2. 配置数据库

默认连接 `localhost:3306`、账号 `root`、空密码，库名 `oy_cinema`（首次启动自动创建）。

有密码时任选一种方式：

**A. 环境变量（推荐）**

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="你的密码"
.\run.bat
```

**B. 本地配置文件**

```powershell
Copy-Item src\main\resources\application-local.yml.example src\main\resources\application-local.yml
# 编辑 application-local.yml，填入 spring.datasource.password
```

项目默认启用 `local` profile（见 `application.yml` 的 `spring.profiles.active`），
该文件存在即生效，且已在 `.gitignore` 中忽略，不会误提交密码。
该文件里也可以直接写 `server.port: 8081` 覆盖端口（本机 8080 被 Steam 占用时使用）。

**C. 直接修改 `application.yml`** 中 `DB_PASSWORD` 的默认值。

也可用 `DB_URL` / `SERVER_PORT` / `CORS_ALLOWED_ORIGINS` 覆盖对应配置。

## 3. 启动

**推荐：双击 `run.bat`**（或在 PowerShell 执行 `.\run.ps1`）。
脚本会自动检测 JDK、下载便携 Maven、执行 `spring-boot:run`。

若已全局安装 Maven：

```bash
mvn spring-boot:run
```

打包运行：

```bash
mvn -DskipTests package
java -jar target/cinema-server.jar
```

启动成功后访问 <http://127.0.0.1:8080/api/health>：

```json
{ "code": 0, "message": "ok", "data": "ok" }
```

启动日志里会打印种子数据统计，例如：

```
种子数据检查完成：影院 +10，影片 +15，场次 +360，评论 +3
```

## 4. 数据初始化

- 表结构：JPA `ddl-auto=update` 自动创建，**无需手工执行 SQL**；
  `src/main/resources/schema.sql` 是完整建表语句，供查阅或手工建库（Spring 不会自动执行，`spring.sql.init.mode=never`）。
- 演示数据由 `config/DataSeeder` 写入，按主键「存在则跳过」：
  - 10 家影院、15 部影片、3 条影评；
  - 每次启动都会补齐「今天起 3 天」的场次，因此隔天启动演示仍有场次；
  - 不会覆盖你在数据库里手工修改过的数据。
- 想重置演示数据：删库重跑，或清空表后重启。

```sql
DROP DATABASE oy_cinema;
```

## 5. 接口一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查 |
| POST | `/api/auth/login` | 登录/注册 `{ code, openId?, nickName, avatarUrl }` |
| GET | `/api/movies?status=` | 影片列表，status 可选 |
| GET | `/api/movies/banners` | 轮播影片 |
| GET | `/api/movies/{id}` | 影片详情（含评论） |
| GET | `/api/cinemas` | 影院列表 |
| GET | `/api/showtimes?movieId=&cinemaId=` | 场次列表（过滤已开场） |
| GET | `/api/showtimes/{id}` | 场次详情 |
| POST | `/api/orders` | 下单 `{ userId, showtimeId, seats }` |
| GET | `/api/orders?userId=` | 我的订单 |
| GET | `/api/orders/{id}` | 订单详情 |
| GET | `/api/users/{userId}/favorites` | 收藏列表 |
| POST | `/api/users/{userId}/favorites/{movieId}/toggle` | 收藏开关 |
| GET | `/api/users/{userId}/reminders` | 提醒列表 |
| POST | `/api/users/{userId}/reminders/{movieId}/toggle` | 提醒开关 |
| GET | `/api/movies/{movieId}/comments` | 评论列表 |
| POST | `/api/movies/{movieId}/comments` | 发表评论（≤300 字） |

座位 key 格式 `行-列`，行从 0 开始（0=A 排），列从 1 开始。
下单规则：每单 1–4 座、座位必须在影厅范围内、不能重复、不能是已售座位、场次必须未开场。

## 6. 测试

```bash
mvn test
```

- `SeatFormatUtilTest`：座位格式工具单测；
- `ApiIntegrationTest`：基于 H2 内存库 + MockMvc 的接口集成测试（登录幂等、下单与座位冲突、参数校验、评论、收藏/提醒），**不需要本机 MySQL**。

## 7. 目录结构

```
src/main/java/com/oy/cinema/
├─ CinemaApplication.java     启动类
├─ controller/                ApiController、GlobalExceptionHandler
├─ service/                   Movie / Showtime / Order / User / Comment
├─ repository/                Spring Data JPA
├─ entity/                    users、movies、cinemas、showtimes、sold_seats、
│                             orders、comments、favorites、reminders
├─ dto/                       请求/响应体（ApiResponse 统一包装）
├─ config/                    DataSeeder、WebConfig
└─ util/                      SeatFormatUtil
src/main/resources/           application.yml、schema.sql、application-local.yml.example
src/test/                     单元测试与集成测试（H2）
```

## 8. 常见问题

| 现象 | 解决 |
| --- | --- |
| `Access denied for user 'root'@'localhost'` | 密码不对：按第 2 节配置 `DB_PASSWORD` / `application-local.yml` |
| `Communications link failure` | MySQL 没启动或端口不是 3306：`net start mysql`，或改 `DB_URL` |
| `Unknown database 'oy_cinema'` | 确认 `DB_URL` 带 `createDatabaseIfNotExist=true`，或手工执行 `schema.sql` |
| 端口 8080 被占用 | 设 `SERVER_PORT=8081`，并同步改小程序 `config/api.ts` |
| 启动没有场次 | 系统时间不正确，或库里 `showtimes` 日期都过期；重启后端会自动补未来三天 |
| 中文注释乱码 | 用 UTF-8 打开；`pom.xml` 已指定 UTF-8 编译 |
| `mvn` 不是内部命令 | 直接用 `run.bat`，不要手敲 `mvn` |
