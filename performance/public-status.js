import http from "k6/http";
import { check, sleep } from "k6";
export const options = {
  vus: 5,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<750"],
  },
};
export default function () {
  const r = http.get(
    `${__ENV.BASE_URL || "http://app:3000"}/api/public/facilities`,
  );
  check(r, { "status 200": (x) => x.status === 200 });
  sleep(1);
}
