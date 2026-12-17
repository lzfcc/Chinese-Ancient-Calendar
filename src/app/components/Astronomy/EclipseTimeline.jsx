import { useId, useRef, useState } from "react";
import { useI18n } from "../ui/i18n";

const DAY = 100;
const TICKS = [0, 25, 50, 75, DAY];
const clock = (time) => {
  const wrapped = time % DAY;
  return wrapped < 0 ? wrapped + DAY : wrapped;
};

function eclipseTrack({ title, data }) {
  const [type, , first, , maximum, last] = data;
  if (
    type === "不食" ||
    ![first, maximum, last].every(
      (time) => time !== "" && Number.isFinite(Number(time))
    )
  )
    return [];

  const [start, peak, end] = [first, maximum, last].map((time) =>
    clock(Number(time))
  );
  const duration = clock(end - start);
  if (!duration || clock(peak - start) > duration) return [];

  return [
    {
      title,
      first,
      maximum,
      last,
      peak,
      periods:
        end < start
          ? [
              [start, DAY],
              [0, end]
            ]
          : [[start, end]]
    }
  ];
}

export default function EclipseTimeline({ output }) {
  const i18n = useI18n();
  const caption = useId();
  const [cursor, setCursor] = useState(50);
  const axis = useRef(null);
  const slider = useRef(null);
  const cursorText = i18n.translate("eclipseTimelineTime", { time: cursor });
  const groups = [
    { key: "perigee", tracks: output.Print1.flatMap(eclipseTrack) },
    { key: "apogee", tracks: output.Print2.flatMap(eclipseTrack) }
  ].filter(({ tracks }) => tracks.length);

  function moveCursor(event) {
    const { left, width } = axis.current.getBoundingClientRect();
    const time = ((event.clientX - left) / width) * DAY;
    setCursor(Math.round(Math.min(DAY, Math.max(0, time)) * 10) / 10);
  }

  const pointerEvents = {
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0) return;
      slider.current.focus({ preventScroll: true });
      event.currentTarget.setPointerCapture(event.pointerId);
      if (event.currentTarget === axis.current) moveCursor(event);
    },
    onPointerMove(event) {
      if (event.currentTarget.hasPointerCapture(event.pointerId))
        moveCursor(event);
    }
  };

  function moveWithKey(event) {
    switch (event.key) {
      case "Home":
        setCursor(0);
        break;
      case "End":
        setCursor(DAY);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        setCursor((time) => Math.max(0, Math.round(time * 10) - 1) / 10);
        break;
      case "ArrowRight":
      case "ArrowUp":
        setCursor((time) => Math.min(DAY * 10, Math.round(time * 10) + 1) / 10);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <figure className="eclipse-timeline" aria-labelledby={caption}>
      <figcaption id={caption}>
        {i18n.translate("eclipseTimelineTitle")}
      </figcaption>
      {groups.length ? (
        <>
          <p>{i18n.translate("eclipseTimelineHint")}</p>
          <div className="eclipse-tracks">
            <div className="eclipse-cursor-readout" aria-hidden="true">
              {cursorText}
            </div>
            <div
              className="eclipse-axis"
              ref={axis}
              aria-hidden="true"
              {...pointerEvents}
            >
              {TICKS.map((time) => (
                <span key={time} style={{ left: `${time}%` }}>
                  {time}
                </span>
              ))}
            </div>
            {groups.map(({ key, tracks }) => (
              <div className="eclipse-track-group" key={key}>
                <strong>{i18n.translate(key)}</strong>
                {tracks.map(
                  ({ title, first, maximum, last, peak, periods }) => {
                    const label = i18n.translate("eclipseTimelineTrack", {
                      title,
                      first,
                      maximum,
                      last
                    });
                    return (
                      <div className="eclipse-track-row" key={title}>
                        <span aria-hidden="true">{title}</span>
                        <div
                          className="eclipse-track"
                          role="img"
                          aria-label={label}
                          title={label}
                        >
                          {periods.map(([start, end]) => (
                            <span
                              className="eclipse-period"
                              key={start}
                              style={{
                                left: `${start}%`,
                                width: `${end - start}%`
                              }}
                            />
                          ))}
                          <span
                            className="eclipse-maximum"
                            style={{ left: `${peak}%` }}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            ))}
            <div className="eclipse-cursor-area">
              <div
                className="eclipse-cursor"
                ref={slider}
                role="slider"
                tabIndex={0}
                aria-label={i18n.translate("eclipseTimelineCursor")}
                aria-valuemin={0}
                aria-valuemax={DAY}
                aria-valuenow={cursor}
                aria-valuetext={cursorText}
                style={{ left: `${cursor}%` }}
                onKeyDown={moveWithKey}
                {...pointerEvents}
              />
            </div>
          </div>
        </>
      ) : (
        <p>{i18n.translate("eclipseTimelineEmpty")}</p>
      )}
    </figure>
  );
}
