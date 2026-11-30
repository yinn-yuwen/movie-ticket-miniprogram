/** 是否使用 Java 后端（false 时走本地 Mock + storage，可离线演示） */
export const USE_BACKEND = true

/**
 * 后端地址。
 *
 * - 当前指向 8081：本机 8080 被 Steam 占用，后端在 application-local.yml 里改用了 8081；
 * - 若后端跑在 8080（例如换了台电脑），把这里和 application-local.yml 的端口一起改回 8080；
 * - 真机预览：改成电脑的局域网 IP，例如 http://192.168.1.100:8081。
 */
export const API_BASE_URL = 'http://127.0.0.1:8081'
