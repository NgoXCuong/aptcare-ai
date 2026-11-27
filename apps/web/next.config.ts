import type { NextConfig } from 'next';
// Tách build tích hợp để không dùng nhầm giao diện dev đang mở ở cổng 3000.
const config: NextConfig = { poweredByHeader: false, distDir: process.env.APTCARE_TEST_BUILD === '1' ? '.next-test' : '.next' };
export default config;
