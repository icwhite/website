import { getProfile } from "../lib/content";
import HomeClient from "./HomeClient";

export default function Page() {
  return <HomeClient profile={getProfile()} />;
}
