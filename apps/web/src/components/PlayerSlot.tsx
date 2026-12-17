import type { SlotPlayer } from "../hooks/useHostRoom";
import { PLAYER_HEX } from "../theme/playerColors";

export default function PlayerSlot({ index, player }: { index: number; player?: SlotPlayer }) {
  const badge = `P${index + 1}`;

  if (!player) {
    return (
      <div className="flex aspect-[4/5] flex-col items-center justify-center gap-4 rounded-[18px] border-[1.5px] border-dashed border-white/12 bg-recess text-muted">
        <span className="text-xs font-semibold tracking-widest">{badge}</span>
        <div className="grid size-14 place-items-center rounded-full border-[1.5px] border-dashed border-white/12 text-2xl">+</div>
        <span className="text-sm font-medium">Scan to join</span>
      </div>
    );
  }

  return (
    <div className="animate-join relative flex aspect-[4/5] flex-col items-center justify-center gap-4 rounded-[18px] border-t border-white/10 bg-surface p-5">
      <span className="absolute left-4 top-4 text-xs font-semibold tracking-widest text-muted">{badge}</span>
      <div className="grid size-16 place-items-center rounded-full text-2xl font-bold text-bg" style={{ background: PLAYER_HEX[player.color] }}>
        {player.name[0]?.toUpperCase()}
      </div>
      <span className="max-w-full truncate text-lg font-semibold">{player.name}</span>
      <span className="rounded-full bg-pill px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
        {player.ready ? "Ready" : "Joined"}
      </span>
    </div>
  );
}
