"use client";
import { Mark, Drawing, Icon } from "./art";
import { tools, progress } from "../helpers/game";
import { play } from "./play";
import { useEffect, useRef, useState } from "react";
function P({
  id,
  children,
  c = "",
}: {
  id: string;
  children: React.ReactNode;
  c?: string;
}) {
  return (
    <span className={c} data-piece={id}>
      <span
        data-visual=""
        tabIndex={typeof children === "string" ? 0 : undefined}
      >
        {children}
      </span>
    </span>
  );
}
const stories = [
  [
    "Think together",
    "Sketch a rough idea, leave a note and shape it together on one shared canvas.",
  ],
  [
    "Stay organised",
    "Give every handoff a home, from the first draft to Friday’s release.",
  ],
  [
    "Make progress",
    "See what’s moving, what’s blocked and what’s ready to ship.",
  ],
];
function Workspace() {
  return (
    <section className="stage" id="product">
      <div className="board">
        <P id="side">
          <b className="brand">
            <Mark />
            Studio
          </b>
          <small>
            ⌕　 Search
            <br />
            ◫　 Inbox
            <br />
            ☆　 Favourites
          </small>
          <em>WORKSPACE</em>
          <strong>◉　Release week</strong>
          <small>
            ◌　 Brand studio
            <br />
            ◇　 Resources
          </small>
        </P>
        <div className="week">
          <P id="title">
            <b>Release week</b>
            <em>JUN 16 — 19</em>
          </P>
          <div className="days">
            {["Tue", "Wed", "Thu", "Fri"].map((d, i) => (
              <P id={d} key={d}>
                <em>{d}</em> {16 + i}
              </P>
            ))}
          </div>
          {[
            "Finalise illustrations",
            "Review landing page",
            "Ship Forma 2.0",
          ].map((t, i) => (
            <P key={t} id={"task" + i} c="task">
              {t}
            </P>
          ))}
        </div>
        <div className="rail">
          <P id="ring">
            <svg viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="41"
                fill="none"
                stroke="#eee"
                strokeWidth="12"
              />
              <circle
                cx="50"
                cy="50"
                r="41"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeDasharray="193 260"
                transform="rotate(-90 50 50)"
              />
              <text x="50" y="57" textAnchor="middle" fontSize="21">
                75%
              </text>
            </svg>
            Launch progress
          </P>
          <P id="note1">Check mobile first!</P>
          <P id="note2">Ready for Friday</P>
        </div>
        {["Mia", "Leo"].map((name) => (
          <P key={name} id={name} c="cursor">
            <svg width="26" height="30" viewBox="0 0 26 30">
              <path d="M2 2L24 19L13 19L7 28Z" stroke="white" strokeWidth="2" />
            </svg>
            {name}
          </P>
        ))}
      </div>
    </section>
  );
}
function Site() {
  return (
    <main id="top">
      <div className="wrap">
        <nav>
          <P id="logo">
            <a className="brand" href="#top">
              <Mark />
              Forma
            </a>
          </P>
          {["Product", "Features", "About"].map((t) => (
            <P key={t} id={t} c="navlink">
              <a href={"#" + t.toLowerCase()}>{t}</a>
            </P>
          ))}
          <P id="login">
            <button
              onClick={() =>
                alert("Forma is a fictional workspace. No account needed.")
              }
            >
              Log in
            </button>
          </P>
          <P id="join">
            <a className="pill" href="#product">
              Get started
            </a>
          </P>
        </nav>
        <section className="hero">
          <div>
            <h1 className="display">
              {["Bring", "clarity", "to", "your", "work."].map((t, i) => (
                <span key={t}>
                  <P id={t}>{t}</P>
                  {i === 2 ? (
                    <>
                      <br />{" "}
                    </>
                  ) : i < 4 ? (
                    " "
                  ) : null}
                </span>
              ))}
            </h1>
            <P id="intro">
              One beautifully simple workspace for everything your team does.
            </P>
            <div className="actions">
              <P id="start">
                <a href="#product" className="pill">
                  Get started
                </a>
              </P>
              <P id="see">
                <a href="#features" className="pill secondary">
                  See features
                </a>
              </P>
            </div>
          </div>
          <div className="scene">
            {[0, 1, 2, 3].map((n) => (
              <P key={n} id={"art" + n}>
                <Drawing n={n} />
              </P>
            ))}
          </div>
        </section>
        <Workspace />
        <div id="features">
          {stories.map(([t, s], i) => (
            <section className="story" key={t}>
              <div>
                <P id={t}>
                  <h2>{t}</h2>
                </P>
                <P id={s}>{s}</P>
              </div>
              <div className="poster">
                <P id={"poster" + i}>
                  <svg
                    viewBox="0 0 360 240"
                    fill="white"
                    stroke="black"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  >
                    {i === 0 ? (
                      <>
                        <path d="M52 164C-112-42 478-46 330 144Q280 208 149 191L64 233Z" />
                        <path
                          d="M75 104Q134 3 114 109T191 91T266 105"
                          fill="none"
                          strokeWidth="9"
                          strokeLinecap="round"
                        />
                      </>
                    ) : i === 1 ? (
                      <>
                        <path
                          fill="var(--mint)"
                          d="M14 210V29H138L170 62H322V210Z"
                        />
                        <path d="M55 170V12H287V170M86 52H248M86 84H199" />
                        <path
                          fill="var(--lime)"
                          d="M14 210L47 99H350L316 210Z"
                        />
                      </>
                    ) : (
                      <>
                        <path
                          fill="var(--coral)"
                          d="M10 221V160H105V105H201V50H301V221Z"
                        />
                        <path
                          d="M35 117L146 16M85 16H146V76"
                          fill="none"
                          strokeWidth="12"
                        />
                      </>
                    )}
                  </svg>
                </P>
                <P id={"badge" + i}>
                  <Drawing n={[1, 3, 2][i]} />
                </P>
              </div>
            </section>
          ))}
        </div>
      </div>
      <footer id="about">
        <div className="wrap">
          <div className="letters">
            <small>At least the backend is fine.</small>
            {[..."Forma"].map((t) => (
              <P key={t} id={"foot" + t}>
                {t}
              </P>
            ))}
          </div>
          <div className="links">
            {["Product", "Features", "Top"].map((t) => (
              <P key={t} id={"link" + t}>
                <a href={"#" + t.toLowerCase()}>{t}</a>
              </P>
            ))}
            <P id="legal">© Forma Studio 2026</P>
          </div>
        </div>
      </footer>
    </main>
  );
}
function Dock() {
  const [tool, setTool] = useState<(typeof tools)[number]>("Grab");
  const [muted, setMuted] = useState(true);
  const [score, update] = useState(progress([]).read());
  const [show, setShow] = useState(true);
  const [wreck, setWreck] = useState(false);
  const game = useRef<ReturnType<typeof play> | null>(null);
  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active)
        game.current = play(update, setTool, () => setShow(false), setWreck);
    });
    return () => {
      active = false;
      game.current?.dispose();
    };
  }, []);
  return (
    <>
      <canvas aria-hidden />
      <aside>
        {wreck ? (
          <button
            className="hint"
            onClick={() =>
              window.scrollTo({
                top: document.body.scrollHeight,
                behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                  ? "instant"
                  : "smooth",
              })
            }
          >
            View wreckage ↓
          </button>
        ) : (
          show && <div className="hint">Try dragging a word.</div>
        )}
        <div className="dock">
          <div className="tools">
            {tools.map((t, i) => (
              <button
                key={t}
                aria-pressed={tool === t}
                data-tip={t + " · " + (i + 1)}
                onClick={() => game.current?.choose(t)}
              >
                <Icon n={i} />
                {t}
              </button>
            ))}
          </div>
          <div className="status">
            <div aria-live="polite">
              <b>{score.percent}% damage</b>
              <small>{score.caption}</small>
            </div>
            <button
              className="sound"
              aria-label={muted ? "Enable sound" : "Mute"}
              onClick={() => {
                setMuted(!muted);
                game.current?.mute(!muted);
              }}
            >
              <svg
                width="23"
                height="23"
                viewBox="0 0 24 24"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.7"
              >
                <path d="M3 9h4l5-5v16l-5-5H3Z" />
                <path
                  d={
                    muted ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8m3-11q7 7 0 14"
                  }
                />
              </svg>
            </button>
            <button
              className="restore"
              onClick={() => game.current?.restore()}
              data-tip="Restore · R"
            >
              <span>↺</span> Restore
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
export default function Page() {
  return (
    <div className="forma">
      <Site />
      <Dock />
    </div>
  );
}
