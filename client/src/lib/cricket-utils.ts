export function calculateRunRate(runs: number, balls: number): string {
  if (balls === 0) return "0.00";
  return ((runs / balls) * 6).toFixed(2);
}

export function formatOvers(balls: number): string {
  const overs = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return remainingBalls === 0 ? overs.toString() : `${overs}.${remainingBalls}`;
}

export function formatOversFromBalls(allBalls: any[]): string {
  // Only count valid balls (exclude wides and no balls)
  const validBalls = allBalls.filter(b => 
    !b.isExtra || (b.extraType !== 'wide' && b.extraType !== 'noball')
  );
  return formatOvers(validBalls.length);
}

export function calculateStrikeRate(runs: number, ballsFaced: number): string {
  if (ballsFaced === 0) return "0.00";
  return ((runs / ballsFaced) * 100).toFixed(2);
}

export function calculateEconomy(runsConceded: number, ballsBowled: number): string {
  if (ballsBowled === 0) return "0.00";
  const overs = ballsBowled / 6;
  return (runsConceded / overs).toFixed(2);
}

export function getBallsInOver(totalBalls: number): number {
  return totalBalls % 6;
}

export function getOverNumber(totalBalls: number): number {
  return Math.floor(totalBalls / 6);
}
