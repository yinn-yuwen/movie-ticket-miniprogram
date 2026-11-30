# 影院购票微信小程序（miniprogram + Spring Boot）

> 微信小程序期末实验作品 · 2023463030531 尹榆文 / 2023463030524 区健铭
>
> 一个「选片 → 选影院 → 选场次 → 选座 → 下单 → 查看订单」的完整购票闭环，
> 前端 TypeScript + Sass，后端 Spring Boot + JPA + MySQL，另附可离线运行的本地 Mock 模式。

---

## 1. 项目简介

小程序首页展示热映 / 预售 / 即将上映影片，支持按类型筛选与片名搜索；详情页可看预告片、收藏影片、设置上映提醒、发表评论；购票流程覆盖影院地图（腾讯位置服务 POI + 距离排序）、场次选择、可视化选座（8 行 × 10 列，含已售 / 已选状态）、订单确认与订单详情。

后端提供 REST API 与数据库持久化：用户、影片、影院、场次、已售座位、订单、评论、收藏、上映提醒共 9 张表。演示环境不接真实支付，点击「支付」即视为支付成功并把座位写入 `sold_seats`，重复座位会被拒绝。

即使没有启动后端，小程序也能以 **Mock 模式** 完整走通全部流程（`miniprogram/config/api.ts` 里 `USE_BACKEND = false`），方便课堂演示与断网答辩。

---

## 2. 功能清单

### 小程序端

| 模块 | 功能 |
| --- | --- |
| 首页 | 轮播（3 张 banner）、热映 / 预售 / 即将上映三个状态 tab、口碑榜单（按评分排序）、一键购票 |
| 搜索分类 | 片名模糊搜索（300ms 防抖）、6 种类型筛选、搜索与分类联动、空结果提示 |
| 影片详情 | 封面信息、剧情简介、预告片播放、近期 3 个场次预览、收藏、上映提醒、评论区（发布 / 列表） |
| 影院 | 微信定位 → 腾讯地图 POI 附近影院 → 按距离排序、地图打点与气泡、重新定位、查看排片、一键导航 |
| 场次 | 影片信息 + 影院下拉切换、按日期分组（今天 / 明天 / 具体日期）、余座提示、满座拦截 |
| 选座 | 座位图（A–H 排）、可选 / 已选 / 已售图例、最多 4 座、实时合计、支付后自动剔除已售座位 |
| 订单 | 确认页（影片 / 影院 / 场次 / 座位 / 片长 / 合计）、模拟支付、订单详情、复制订单号 |
| 我的 | 登录（微信头像 + 昵称）、订单列表、收藏列表、数量统计、下拉刷新、退出登录 |
| 通用 | 自定义导航栏组件（适配胶囊按钮与安全区）、统一登录拦截、后端不可用时的 Mock 回退 |

### 后端

| 能力 | 说明 |
| --- | --- |
| 统一响应体 | `{ code, message, data }`，`code=0` 成功、`code=1` 业务失败 |
| 全局异常处理 | `@RestControllerAdvice` 把校验失败转成可读文案，不向前端暴露堆栈 |
| 幂等种子数据 | 首次启动建 10 家影院 / 15 部影片 / 评论；每次启动补齐「今天起 3 天」的场次，隔天演示不会空 |
| 下单校验 | 用户存在、场次存在且未开场、座位格式与影厅范围、每单 ≤ 4 座、座位去重、已售拦截 |
| 并发安全 | `sold_seats` 以 `(showtime_id, seat_key)` 作联合主键，重复插入直接被数据库拒绝 |
| 登录身份 | 小程序端生成稳定 openId，退出重登仍是同一账号（真实项目应换成 code2Session） |
| 查询优化 | 场次列表批量查已售座位与影院 / 影片名称，避免 N+1 |
| 自动化测试 | 6 个接口集成测试 + 座位工具单测，使用 H2 内存库，无需本机 MySQL |

---

## 3. 技术栈

| 层 | 技术 |
| --- | --- |
| 小程序 | 微信原生框架、TypeScript 4.9、Sass、自定义组件、`wx.request` / `wx.getLocation` / `wx.openLocation` / `wx.createMapContext` |
| 后端 | Java 8、Spring Boot 2.7.18、Spring MVC、Spring Data JPA、Hibernate、MySQL 8、Maven |
| 测试 | JUnit 5、Mockito、AssertJ、H2、MockMvc |
| 地图 | 腾讯位置服务 WebService API（附近电影院 POI） |

---

## 4. 目录结构

```
.
├─ miniprogram/                  小程序源码（TS + Sass）
│  ├─ app.ts / app.json / app.scss
│  ├─ pages/                     10 个页面：home、cinema、category、detail、showtime、
│  │                            seat、order-confirm、order-detail、login、me
│  ├─ components/navigation-bar/ 自定义导航栏（胶囊避让 + 安全区 + 返回兜底）
│  ├─ utils/                     apiClient、backendApi、movie/showtime/cinema/seat/order Service、
│  │                            storage、session、location
│  ├─ data/                      movies、cinemas、showtimes（本地 Mock 数据）
│  ├─ config/                    api.ts（后端开关与地址）、map.ts（腾讯地图 Key）
│  └─ images/                    tabBar 图标与默认头像
├─ server/                       Spring Boot 后端
│  ├─ src/main/java/com/oy/cinema/
│  │  ├─ controller/             ApiController、GlobalExceptionHandler
│  │  ├─ service/                Movie / Showtime / Order / User / Comment
│  │  ├─ repository/             Spring Data JPA 接口
│  │  ├─ entity/                 9 张表对应实体
│  │  ├─ dto/                    请求 / 响应体
│  │  ├─ config/                 DataSeeder、WebConfig（CORS）
│  │  └─ util/                   SeatFormatUtil
│  ├─ src/main/resources/        application.yml、schema.sql、application-local.yml.example
│  ├─ src/test/                  ApiIntegrationTest、SeatFormatUtilTest（H2）
│  ├─ run.bat / run.ps1          一键下载便携 Maven 并启动
│  └─ README.md                  后端单独说明
├─ typings/index.d.ts            项目全局类型（Movie / Showtime / Order / MapMarker …）
├─ tsconfig.json                 TS 类型检查配置（npm run typecheck）
├─ project.config.json           小程序项目配置（TS / Sass 编译插件已开启）
└─ package.json                  devDependencies：typescript、miniprogram-api-typings
```

---

## 5. 快速开始

### 5.1 环境要求

| 依赖 | 版本 | 是否必需 |
| --- | --- | --- |
| 微信开发者工具 | 稳定版 1.06+ | 必需 |
| JDK | 8 或 11 | 跑后端时必需 |
| MySQL | 8.x | 跑后端时必需 |
| Maven | 3.6+ | 可选，`run.bat` 会自动下载便携版 |
| Node.js | 16+ | 可选，仅用于 `npm run typecheck` |

### 5.2 启动后端

先确认 MySQL 已启动，然后二选一：

**方式 A（推荐，零配置）**

```powershell
cd server
.\run.bat
```

`run.bat` 会检测本机 JDK / Maven，必要时下载便携 Maven，然后执行 `spring-boot:run`。
启动成功后访问 <http://127.0.0.1:8080/api/health>，应返回：

```json
{ "code": 0, "message": "ok", "data": "ok" }
```

**方式 B（已装 Maven）**

```powershell
cd server
mvn spring-boot:run
```

> 数据库会在首次启动时自动创建（连接串带 `createDatabaseIfNotExist=true`），
> 表结构与演示数据由 JPA `ddl-auto=update` 与 `DataSeeder` 自动生成，**无需手工执行 SQL**。

### 5.3 配置数据库账号密码

默认账号 `root`、空密码。若你的 MySQL 有密码，任选一种方式：

1. **本地配置文件（推荐，IDEA / run.bat 都生效）**

   把 `server/src/main/resources/application-local.yml.example` 复制为
   `application-local.yml`，填入：

   ```yaml
   spring:
     datasource:
       username: root
       password: 你的密码
   ```

   项目默认启用 `local` profile，文件存在即自动生效，且已被 `.gitignore` 忽略。
   （若本机已有该文件——例如为避免 8080 端口冲突顺带设了 `server.port: 8081`——以该文件为准。）

2. **环境变量**（只对当前终端启动的进程生效，IDEA 里点运行不继承）

   ```powershell
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="你的密码"
   cd server; .\run.bat
   ```

3. **直接改 `application.yml`** 的 `DB_PASSWORD` 默认值（不推荐，容易误提交密码）。

### 5.4 运行小程序

1. 微信开发者工具 →「导入项目」→ 选择本仓库根目录（`project.config.json` 所在目录）。
2. AppID 可用测试号，或改成自己的 AppID（`project.config.json` 的 `appid`）。
3. 详情 → 本地设置 → 勾选 **不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书**。
4. 确认 `miniprogram/config/api.ts`（**端口必须与后端一致**）：

   ```ts
   export const USE_BACKEND = true            // false = 纯本地 Mock 演示
   export const API_BASE_URL = 'http://127.0.0.1:8081'
   ```

   - 本机 8080 被 Steam 占用，所以后端与这里都用了 `8081`；
   - 换到没有端口冲突的电脑：删掉 `application-local.yml` 里的 `server.port`，这里改回 `8080`；
   - 模拟器：保持 `127.0.0.1` 即可。
   - 真机预览：改成电脑局域网 IP，如 `http://192.168.1.100:8080`，并保证手机与电脑同一 WiFi。
5. 编译运行。若之前提交过旧版页面 `.js`，本项目已删除这些编译产物——
   开发者工具会依据 `project.config.json` 的 `useCompilerPlugins: ["typescript","sass"]`
   自动从 `.ts` / `.scss` 生成 `.js` / `.wxss`，无需手工处理。

---

## 6. 配置说明

| 配置 | 位置 | 说明 |
| --- | --- | --- |
| 是否使用后端 | `miniprogram/config/api.ts` → `USE_BACKEND` | `false` 时全部走本地 Mock + Storage，无需启动 Java |
| 后端地址 | `miniprogram/config/api.ts` → `API_BASE_URL` | 真机改成局域网 IP |
| 腾讯地图 Key | `miniprogram/config/map.ts` → `TENCENT_MAP_KEY` | 仓库内为演示 Key，建议自行到 [lbs.qq.com](https://lbs.qq.com/) 申请并替换；`USE_TENCENT_POI=false` 时直接用内置影院列表 |
| 数据库 | `server/src/main/resources/application.yml` | 支持 `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` 环境变量覆盖 |
| 端口 | 同上 `SERVER_PORT` | 默认 8080 |

> ⚠️ 上线前请把小程序后台的 `request` 合法域名配置成自己的 HTTPS 域名，
> 并删除仓库里的演示 AppID、腾讯地图 Key。

---

## 7. 接口一览

所有接口以 `/api` 开头，返回 `{ code, message, data }`。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查 |
| POST | `/api/auth/login` | 登录 / 注册，body：`{ code, openId?, nickName, avatarUrl }` |
| GET | `/api/movies?status=` | 影片列表，`status` 可选 `now_showing` / `presale` / `coming_soon` |
| GET | `/api/movies/banners` | 首页轮播影片 |
| GET | `/api/movies/{id}` | 影片详情（含评论） |
| GET | `/api/cinemas` | 影院列表 |
| GET | `/api/showtimes?movieId=&cinemaId=` | 场次列表（只返回未开场的，含已售座位与余座） |
| GET | `/api/showtimes/{id}` | 场次详情 |
| POST | `/api/orders` | 下单，body：`{ userId, showtimeId, seats: ["0-1"] }` |
| GET | `/api/orders?userId=` | 我的订单 |
| GET | `/api/orders/{id}` | 订单详情 |
| GET | `/api/users/{userId}/favorites` | 收藏的影片 id 列表 |
| POST | `/api/users/{userId}/favorites/{movieId}/toggle` | 收藏 / 取消收藏 |
| GET | `/api/users/{userId}/reminders` | 上映提醒的影片 id 列表 |
| POST | `/api/users/{userId}/reminders/{movieId}/toggle` | 设置 / 取消提醒 |
| GET | `/api/movies/{movieId}/comments` | 评论列表 |
| POST | `/api/movies/{movieId}/comments` | 发表评论，body：`{ userId, author, content }`（≤300 字） |

示例：

```json
POST /api/orders
{ "userId": 1, "showtimeId": "st-1-c1-2026-12-01-1930", "seats": ["0-1", "0-2"] }

{ "code": 0, "message": "ok",
  "data": { "id": "ord-1764...-0731", "totalPrice": 96, "statusLabel": "已支付",
            "seatsLine": "A排1座、A排2座", "movieTitle": "星际归途", ... } }
```

座位 key 约定：`行-列`，行列都从 0/1 起算，行 0 = A 排，列 1 = 第 1 座。

---

## 8. 数据库设计

完整建表语句见 [`server/src/main/resources/schema.sql`](server/src/main/resources/schema.sql)（JPA 会自动建表，该文件用于查阅 / 手工建库）。

| 表 | 主键 | 说明 |
| --- | --- | --- |
| `users` | `id` | 用户，`open_id` 唯一 |
| `movies` | `id` | 影片，`types` 逗号分隔类型 |
| `cinemas` | `id` | 影院，含经纬度 |
| `showtimes` | `id` | 场次，`date` + `start_time` 字符串，便于跨端一致 |
| `sold_seats` | `(showtime_id, seat_key)` | 已售座位，联合主键防重复售出 |
| `orders` | `id` | 订单，`seats` 逗号分隔座位 key |
| `comments` | `id` | 评论 |
| `favorites` | `(user_id, movie_id)` | 收藏 |
| `reminders` | `(user_id, movie_id)` | 上映提醒 |

---

## 9. 测试与静态检查

```powershell
# 后端：单元测试 + 接口集成测试（H2 内存库，不依赖 MySQL）
cd server
mvn test

# 小程序：TypeScript 类型检查
npm install
npm run typecheck
```

`ApiIntegrationTest` 覆盖：健康检查与影片 / 轮播 / 详情、同一 openId 重复登录返回同一用户、下单成功与座位重复被拒、超 4 座 / 非法座位 / 场次不存在 / 用户不存在等参数校验、评论长度限制与列表回显、收藏与提醒的开关。

---

## 10. 常见问题（FAQ）

| 现象 | 原因与解决 |
| --- | --- |
| 后端启动报 `Access denied for user 'root'@'localhost'` | MySQL 密码不对：按 5.3 设置 `DB_PASSWORD` / `application-local.yml` |
| 小程序请求报「未勾选『不校验合法域名』或 API 地址不可达」 | 开发者工具勾选「不校验合法域名」；确认后端已在 8080 启动 |
| 请求报「无法连接后端」 | 真机调试时 `127.0.0.1` 指向手机自身，改成电脑局域网 IP |
| 后端启动报 `Port 8080 was already in use` | 8080 被其他软件占用（本机是 Steam 的 `steamwebhelper`）：启动前设 `$env:SERVER_PORT="8081"`，并把 `miniprogram/config/api.ts` 的 `API_BASE_URL` 改成 `http://127.0.0.1:8081` |
| 页面空白、只有导航栏 | 页面 `.js` 是旧模板残留：本项目已删除，重新编译即可由 TS 生成；仍异常时清缓存重启开发者工具 |
| 首页没有图片 | 封面用的是 `picsum.photos` 在线随机图，需联网；离线可把 `data/movies.ts` 的 `cover()` 改成 `images/` 本地图 |
| 影院页提示「POI 加载失败，展示演示影院」 | 腾讯地图 Key 失效 / 未联网，已自动回退到内置 10 家影院 |
| 场次列表为空 | 后端只返回「未开场」场次；确认系统时间正确，或重启后端让 `DataSeeder` 补齐未来三天场次 |
| 支付提示「座位已被占用」 | 该座位在 `sold_seats` 中已存在（可能是上次下单成功），回选座页换座位 |
| 真机定位失败 | 在「设置」中开启位置权限；拒绝后页面会用天安门作为默认中心 |

---

## 11. 设计说明（答辩要点）

1. **双模式数据层**：所有页面只调用 `utils/*Service`，Service 内部按 `USE_BACKEND` 决定走后端还是本地 Mock，因此断网也能演示，切换后端不改页面代码。
2. **座位并发控制**：`sold_seats` 联合主键 + 下单前批量校验 + 事务，重复售出会被数据库拒绝；前端支付后重新拉取场次，自动剔除已售座位。
3. **登录态设计**：小程序端生成稳定 `openId` 并持久化，解决 `wx.login` 的 code 每次都变、导致重复建号、历史订单丢失的问题；真实项目替换为 `code2Session` 即可。
4. **种子数据幂等**：影院 / 影片 / 评论按主键跳过，场次按「日期 + 影院 + 时段」生成 id 并逐条补齐，保证第二天打开仍有场次。
5. **自定义导航栏**：根据胶囊按钮位置动态计算左右留白与状态栏高度，兼容 iOS / Android / 开发者工具；无上一页时（分享进入）返回按钮回退到首页。
6. **统一错误出口**：后端 `GlobalExceptionHandler` 把参数错误转成中文提示，前端 `request` 统一处理 `code != 0` 与网络异常。

---

## 12. 开发约定

- 页面/工具逻辑写在 `.ts`，样式写在 `.scss`；**不要提交页面编译后的 `.js`**（已在 `.gitignore` 中忽略），避免旧产物覆盖新代码。
- 新增页面需同时登记 `miniprogram/app.json` 的 `pages`，非 tabBar 页面记得引入 `navigation-bar` 组件并在 `*.json` 里声明。
- 类型统一放 `typings/index.d.ts`，业务接口返回值在 `utils/backendApi.ts` 中声明。
- 后端新增接口：`controller → service → repository`，异常直接抛 `IllegalArgumentException` / `IllegalStateException`，由全局异常处理转成 `code=1`。
- 提交前执行 `npm run typecheck` 与 `mvn test`。

---

## 13. 作者

| 姓名 | 学号 |
| --- | --- |
| 尹榆文 | 2023463030531 |
| 区健铭 | 2023463030524 |

课程：微信小程序开发 · 期末实验
