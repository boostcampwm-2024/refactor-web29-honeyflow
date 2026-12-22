import { cpus } from "node:os";

/** 부팅 이후 평균 CPU 사용률(%) */
export function getCpuUsage() {
  const times = cpus().map(({ times }) => times);
  const idle = times.reduce((sum, time) => sum + time.idle, 0);
  const total = times
    .flatMap((time) => Object.values(time))
    .reduce((sum, time) => sum + time, 0);

  return Number((((total - idle) / total) * 100).toFixed(2));
}
