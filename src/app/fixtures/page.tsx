import { redirect } from "next/navigation";

import { getLeagueState } from "@/lib/league";


export default async function FixturesIndex() {
  const state = await getLeagueState();
  const id = state.current && state.current.state !== "final" && state.current.state !== "provisional"
    ? state.current.id
    : (state.next?.id ?? state.current?.id ?? 1);
  redirect(`/fixtures/${id}`);
}
