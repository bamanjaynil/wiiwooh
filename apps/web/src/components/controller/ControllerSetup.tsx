import { PlayerName, RoomCode, ROOM_CODE_LEN } from "@wiiwooh/shared";
import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { PLAYER_HEX, type PlayerColor } from "../../theme/playerColors";
import "./controller.css";

const PLAYERS = [
  { color: "sky", name: "Sky blue", shape: "circle" },
  { color: "orange", name: "Orange", shape: "triangle" },
  { color: "green", name: "Green", shape: "diamond" },
  { color: "pink", name: "Pink", shape: "square" },
] as const;

function normalizeRoomCode(value: string) {
  return value.replace(/[^A-HJ-NP-Z]/gi, "").toUpperCase().slice(0, ROOM_CODE_LEN);
}

export type ControllerJoin = { roomCode: string; name: string; color: PlayerColor };

type PanelProps = { title: string; children: ReactNode };

function ControllerPanel({ title, children }: PanelProps) {
  const titleId = useId();
  return (
    <section className="controller-shell" aria-labelledby={titleId}>
      <header className="controller-heading">
        <span className="controller-wordmark">wiiwooh</span>
        <h1 id={titleId}>{title}</h1>
      </header>
      <div className="controller-panel">{children}</div>
    </section>
  );
}

export function JoinScreen({
  initialRoomCode = "",
  takenColors,
  onJoin,
}: {
  initialRoomCode?: string;
  takenColors: readonly PlayerColor[];
  onJoin: (player: ControllerJoin) => void;
}) {
  const [roomCode, setRoomCode] = useState(() => normalizeRoomCode(initialRoomCode));
  const [name, setName] = useState("");
  const [color, setColor] = useState<PlayerColor>();
  const validColor = color !== undefined && !takenColors.includes(color);
  const canJoin = validColor && RoomCode.safeParse(roomCode).success && PlayerName.safeParse(name).success;
  const codeId = useId();
  const nameId = useId();
  const colorGroup = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canJoin && color) onJoin({ roomCode, name: name.trim(), color });
  }

  return (
    <ControllerPanel title="Join a room">
      <form className="controller-columns controller-join" onSubmit={submit}>
        <div className="controller-fields">
          <label htmlFor={codeId}>Room code</label>
          <div className="controller-code">
            <input id={codeId} value={roomCode} onChange={(event) => setRoomCode(normalizeRoomCode(event.target.value))}
              autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-describedby={`${codeId}-help`} />
            <div className="controller-code-slots" aria-hidden="true">
              {Array.from({ length: ROOM_CODE_LEN }, (_, index) => <span key={index}>{roomCode[index] || "–"}</span>)}
            </div>
          </div>
          <small id={`${codeId}-help`}>Enter the four letters on the TV. No I or O.</small>
          <label htmlFor={nameId}>Player name</label>
          <input className="controller-name" id={nameId} value={name} maxLength={12}
            onChange={(event) => setName(event.target.value)} autoComplete="off" />
        </div>
        <div className="controller-selection">
          <fieldset>
            <legend>Choose your player</legend>
            <div className="controller-colors">
              {PLAYERS.map((player, index) => {
                const taken = takenColors.includes(player.color);
                return (
                  <label key={player.color} className="controller-swatch"
                    style={{ "--player-color": PLAYER_HEX[player.color] } as CSSProperties}>
                    <input type="radio" name={colorGroup} value={player.color}
                      aria-label={`Player ${index + 1}, ${player.name}${taken ? ", taken" : ""}`}
                      checked={color === player.color} disabled={taken} onChange={() => setColor(player.color)} />
                    <span className={`controller-shape controller-shape-${player.shape}`} aria-hidden="true" />
                    <span aria-hidden="true">P{index + 1}{taken && " · taken"}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <button className="controller-action" type="submit" disabled={!canJoin}>Join room</button>
        </div>
      </form>
    </ControllerPanel>
  );
}

const PERMISSION_COPY = {
  "not-asked": { badge: "Ready to connect", title: "Enable motion controls", description: "Allow motion access when the browser prompts you.", icon: "◎" },
  granted: { badge: "Access granted", title: "Motion is ready", description: "Continue to level calibration before joining the game.", icon: "✓" },
  denied: { badge: "Access denied", title: "Motion blocked", description: "Allow motion access in your browser settings, then return here and retry.", icon: "×" },
  unsupported: { badge: "Unsupported", title: "Try another browser", description: "Open the room link in a current mobile browser that supports motion controls.", icon: "!" },
  unavailable: { badge: "Sensor unavailable", title: "No motion input", description: "Check that motion sensors are available on this device, then try again.", icon: "?" },
} as const;

export type MotionPermission = keyof typeof PERMISSION_COPY;

export function MotionScreen({ permission, onEnable, onRetry, onContinue }: {
  permission: MotionPermission;
  onEnable: () => void;
  onRetry: () => void;
  onContinue: () => void;
}) {
  const copy = PERMISSION_COPY[permission];
  return (
    <ControllerPanel title="Motion bay">
      <div className="controller-columns controller-motion" data-permission={permission}>
        <div className="controller-instrument" aria-hidden="true"><span>{copy.icon}</span><small>Motion input</small></div>
        <div className="controller-details">
          <p className="controller-status" role="status">{copy.badge}</p>
          <h2>{copy.title}</h2>
          <p>{copy.description}</p>
          {permission === "not-asked" && <button className="controller-action" onClick={onEnable}>Enable motion</button>}
          {permission === "granted" && <button className="controller-action" onClick={onContinue}>Continue</button>}
          {(permission === "denied" || permission === "unavailable") &&
            <button className="controller-action" onClick={onRetry}>Try again</button>}
        </div>
      </div>
    </ControllerPanel>
  );
}

export function CalibrationScreen({ calibrated, onCalibrate, onContinue }: {
  calibrated: boolean;
  onCalibrate: () => void;
  onContinue: () => void;
}) {
  return (
    <ControllerPanel title="Level calibration">
      <div className="controller-columns controller-calibrate">
        <div className="controller-instrument" aria-hidden="true">
          <small>Level viewfinder</small>
          <div className="controller-level" data-centered={calibrated}><span /></div>
          <small>{calibrated ? "Level confirmed" : "Center the bubble"}</small>
        </div>
        <div className="controller-details">
          <p className="controller-status" role="status">{calibrated ? "Calibrated" : "Not calibrated"}</p>
          <h2>{calibrated ? "Level locked" : "Hold phone level at TV"}</h2>
          <p>{calibrated ? "Your controller is ready." : "Center the bubble, then calibrate."}</p>
          <button className="controller-action" onClick={calibrated ? onContinue : onCalibrate}>
            {calibrated ? "Continue" : "Calibrate"}
          </button>
        </div>
      </div>
    </ControllerPanel>
  );
}

export function RotateOverlay({ portraitOnly = false }: { portraitOnly?: boolean }) {
  const titleId = useId();
  return (
    <aside className={`controller-rotate${portraitOnly ? " controller-portrait-only" : ""}`} aria-labelledby={titleId}>
      <span className="controller-rotate-art" aria-hidden="true"><i />↷<i /></span>
      <h2 id={titleId}>Rotate your phone</h2>
      <p>Hold it sideways like a controller.</p>
    </aside>
  );
}
