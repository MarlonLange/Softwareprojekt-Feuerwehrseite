import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  vus: 1000,
  duration: '30s',
  thresholds: {
    http_req_duration: ["p(99)<3000"],
    http_req_failed: ["rate<0.01"]
  }
};

export default function() {
  let res = http.get('http://localhost:5173/kalenderbereich/kalender');
  check(res, { "status is 200": (res: { status: number; }) => res.status === 200 });
  sleep(1);
}
