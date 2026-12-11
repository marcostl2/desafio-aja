import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  redirects() {
    return [{ source: "/recebimentos", destination: "/consultas", permanent: true }];
  },
};

export default config;
