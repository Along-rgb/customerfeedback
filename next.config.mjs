/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['primereact', 'primeicons']
  }
};

export default nextConfig;
