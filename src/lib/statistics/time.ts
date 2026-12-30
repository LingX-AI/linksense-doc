import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
export const DAY = 86_400

export function utcDay(seconds: number): string {
  return dayjs.unix(seconds).utc().format('YYYY-MM-DD')
}
