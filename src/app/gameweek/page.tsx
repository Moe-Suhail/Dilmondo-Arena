import { redirect } from "next/navigation";

import { getLeagueState } from "@/lib/league";


export default async function GameweekIndex() {
  const state = await getLeagueState();
  redirect(`/gameweek/${state.current?.id ?? 1}`);
}
