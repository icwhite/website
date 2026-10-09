import { getProfile } from "../../lib/content";
import HomeClient from "../HomeClient";

export const metadata = {
  title: "Isadora White | Minecraft",
  description: "Explore Isadora White's research in an interactive Minecraft-style world."
};

export default function MinecraftPage() {
  return <HomeClient profile={getProfile()} />;
}
