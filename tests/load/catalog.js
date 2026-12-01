import http from 'k6/http';
import { check, sleep } from 'k6';

const RAW_URL = (__ENV.BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
const API_BASE = RAW_URL.endsWith('/api/v1') ? RAW_URL : `${RAW_URL}/api/v1`;
const TARGET_VUS = Number(__ENV.TARGET_VUS || 50);
const STAGE_RAMP = __ENV.STAGE_RAMP || '1m';
const STAGE_HOLD = __ENV.STAGE_HOLD || '3m';
const STAGE_DOWN = __ENV.STAGE_DOWN || '1m';

export const options = {
  stages: [
    { duration: STAGE_RAMP, target: TARGET_VUS },
    { duration: STAGE_HOLD, target: TARGET_VUS },
    { duration: STAGE_DOWN, target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const resCatalog = http.get(`${API_BASE}/books?page=1&page_size=12`);
  check(resCatalog, {
    'catálogo 200': (r) => r.status === 200,
    'retorna items': (r) => JSON.parse(r.body).items !== undefined,
  });

  const resFeatured = http.get(`${API_BASE}/books/featured`);
  check(resFeatured, {
    'destacados 200': (r) => r.status === 200,
  });

  sleep(1);
}
