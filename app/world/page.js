import { getProfile } from "../../lib/content";
import HomeClient from "../HomeClient";

export const metadata = {
  title: "Isadora White | Interactive World",
  description: "Explore Isadora White's research in an interactive world."
};

export default function WorldPage() {
  return <HomeClient profile={getProfile()} />;
}
