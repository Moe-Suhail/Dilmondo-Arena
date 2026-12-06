// Images served by the Premier League and FPL CDNs.

export function badgeUrl(teamCode: number) {
  return `https://resources.premierleague.com/premierleague25/badges-alt/${teamCode}.svg`;
}

export function shirtUrl(teamCode: number, goalkeeper = false) {
  return `https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_${teamCode}${goalkeeper ? "_1" : ""}-220.webp`;
}

export function playerPhotoUrl(code: number) {
  return `https://resources.premierleague.com/premierleague25/photos/players/110x140/${code}.png`;
}

/** 500x500 cut-out, for the big hero spots. */
export function playerPhotoHdUrl(code: number) {
  return `https://resources.premierleague.com/premierleague25/photos/players/500x500/${code}.png`;
}
