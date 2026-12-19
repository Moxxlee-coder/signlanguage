import type { NextConfig } from "next";

const local = process.env.SIGNLY_LOCAL === "1" && !process.env.VERCEL;
const config: NextConfig = {
  devIndicators: false,
  async rewrites() {
    if (!local) return [];
    return [
      "api/sign/word",
      "api/playback",
      "media/clips/:file",
      "media/letters/:file",
    ].map((path) => ({
      source: "/private/" + path,
      destination: "http://127.0.0.1:8765/" + path,
    }));
  },
};
export default config;
