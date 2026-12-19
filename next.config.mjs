/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: "/expert", destination: "/expert/index.html" }];
  },
};
export default nextConfig;
