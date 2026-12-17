import { useState } from "react";
import {
  CalibrationScreen,
  JoinScreen,
  MotionScreen,
  RotateOverlay,
} from "../components/controller/ControllerSetup";

const STATES = [
  ["join", "Join room"],
  ["not-asked", "Motion · Not asked"],
  ["granted", "Motion · Granted"],
  ["denied", "Motion · Denied"],
  ["unsupported", "Motion · Unsupported"],
  ["unavailable", "Motion · Unavailable"],
  ["calibrate", "Calibration · Waiting"],
  ["calibrated", "Calibration · Success"],
  ["rotate", "Rotate overlay"],
] as const;

type State = (typeof STATES)[number][0];

export default function DevControllerPage() {
  const requested = new URLSearchParams(location.search).get("state");
  const [state, setState] = useState<State>(() => STATES.find(([key]) => key === requested)?.[0] ?? "join");
  const [notice, setNotice] = useState("");

  function select(next: State) {
    setState(next);
    setNotice("");
  }

  return (
    <main className="controller-demo">
      <div className="controller-demo-controls">
        <label htmlFor="controller-preview-state">Preview state</label>
        <select id="controller-preview-state" value={state} onChange={(event) => select(event.target.value as State)}>
          {STATES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <output>{notice}</output>
      </div>
      <div className="controller-stage">
        {state === "join" ? (
          <JoinScreen initialRoomCode="WKPA" takenColors={["orange"]} onJoin={({ name }) => {
            setState("not-asked");
            setNotice(`${name} joined the preview room.`);
          }} />
        ) : state === "rotate" ? <RotateOverlay /> : state === "calibrate" || state === "calibrated" ? (
          <CalibrationScreen calibrated={state === "calibrated"}
            onCalibrate={() => select("calibrated")} onContinue={() => setNotice("Controller ready.")} />
        ) : (
          <MotionScreen permission={state} onEnable={() => select("granted")}
            onRetry={() => select("not-asked")} onContinue={() => select("calibrate")} />
        )}
        {state !== "rotate" && <RotateOverlay portraitOnly />}
      </div>
    </main>
  );
}
