import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

export const FORTUNE_COOKIE_TIMEZONE = "America/Sao_Paulo";

export function getCivilDateSaoPaulo(date: Date = new Date()): string {
    return dayjs(date).tz(FORTUNE_COOKIE_TIMEZONE).format("YYYY-MM-DD");
}
