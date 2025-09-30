import React, { useEffect, useMemo, useRef, useState } from "react";

// 🍭 FactorLand — a playful, single-file React app for practicing factors
// • Tailwind CSS for styling (no external UI imports required)
// • Kid-friendly "board game" theme
// • Three main areas:
//    1) Factor Finder — type a number and explore its factor pairs
//    2) Subtraction Walk — visualize checking a factor by repeated subtraction
//    3) Quest Mode — mini-quiz with gentle feedback
// • Extras: memory helper, printable mini poster, accessibility

// --------- Helpers ---------
function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

function getFactorPairs(n) {
  if (n <= 0 || !Number.isFinite(n)) return [];
  const pairs = [];
  const limit = Math.floor(Math.sqrt(n));
  for (let d = 1; d <= limit; d++) {
    if (n % d === 0) {
      const q = Math.floor(n / d);
      pairs.push([d, q]);
    }
  }
  // Sort pairs by first value ascending
  return pairs.sort((a, b) => a[0] - b[0]);
}

function toInt(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.floor(Math.abs(n)) : 0;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// A candy tile for the board path
function CandyTile({ label, active, success, onClick }) {
  return (
    <button
      onClick={onClick}
      className={[
        "w-12 h-12 rounded-2xl grid place-items-center text-sm font-bold transition-transform",
        active ? "scale-[1.08] ring-2 ring-white" : "",
        success
          ? "bg-green-300/90 hover:bg-green-300 shadow"
          : "bg-pink-200/90 hover:bg-pink-200 shadow",
      ].join(" ")}
      aria-pressed={!!active}
    >
      {label}
    </button>
  );
}

// A cute badge
function Chip({ children, tone = "info" }) {
  const tones = {
    info: "bg-sky-100 text-sky-900",
    good: "bg-green-100 text-green-900",
    warn: "bg-amber-100 text-amber-900",
    bad: "bg-rose-100 text-rose-900",
  };
  return (
    <span className={["px-2 py-1 rounded-full text-xs font-semibold", tones[tone]].join(" ")}>{children}</span>
  );
}

// Cute divider
function SectionTitle({ icon, title, subtitle }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="text-2xl" aria-hidden>{icon}</div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{title}</h2>
      </div>
      {subtitle ? <p className="text-sm opacity-80">{subtitle}</p> : null}
    </div>
  );
}

export default function FactorLand() {
  const [number, setNumber] = useState(12);
  const [candidate, setCandidate] = useState(3);
  const [walk, setWalk] = useState({ steps: [], remainder: 0, fits: true, running: false });
  const [quest, setQuest] = useState(() => makeQuest());
  const [showPoster, setShowPoster] = useState(false);

  const pairs = useMemo(() => getFactorPairs(number), [number]);
  const maxCheck = Math.max(1, Math.floor(number / 2));

  function makeQuest() {
    const n = randomInt(10, 60);
    // pick a divisor from 2..10 sometimes valid sometimes not
    const d = randomInt(2, 10);
    return { n, d, answered: false, correct: n % d === 0 };
  }

  function startWalk() {
    const n = toInt(number);
    const d = clamp(toInt(candidate), 1, n);
    const steps = [];
    let r = n;
    while (r - d >= 0) {
      steps.push(`${r} − ${d} = ${r - d}`);
      r -= d;
    }
    setWalk({ steps, remainder: r, fits: r === 0, running: false });
  }

  function resetQuest() {
    setQuest(makeQuest());
  }

  // printable mini poster content
  const posterRef = useRef(null);

  function printPoster() {
    setShowPoster(true);
    setTimeout(() => {
      window.print();
    }, 50);
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-fuchsia-200 via-rose-100 to-amber-100 text-slate-900">
      <header className="max-w-5xl mx-auto px-4 pt-6 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍭</span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">FactorLand</h1>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Chip tone="info">Add • Subtract • Collect Pairs</Chip>
            <button
              onClick={printPoster}
              className="rounded-xl bg-white/80 backdrop-blur px-3 py-2 font-semibold shadow hover:bg-white"
            >
              Print One‑Pager
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm opacity-80 max-w-prose">
          Walk the candy path to find <b>factors</b>. Test a number by <b>subtracting in steps</b>. If you land on zero, it fits!
        </p>
      </header>

      {/* Main grid */}
      <main className="max-w-5xl mx-auto px-4 pb-24 grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left column: Factor Finder + Path */}
        <section className="lg:col-span-3">
          <div className="rounded-3xl bg-white/80 backdrop-blur p-5 shadow">
            <SectionTitle icon="🎲" title="Factor Finder" subtitle="Type a number. Explore its pairs." />

            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label className="text-sm font-semibold" htmlFor="num">Number</label>
              <input
                id="num"
                type="number"
                min={1}
                className="w-32 rounded-xl border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                value={number}
                onChange={(e) => setNumber(clamp(toInt(e.target.value || 0), 1, 9999))}
              />
              <Chip tone="good">Always include 1 and {number}</Chip>
            </div>

            {/* Candy path: 1..maxCheck */}
            <div className="mt-6">
              <p className="text-sm font-semibold mb-2">Candy Path — try numbers up to half of {number}:</p>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: Math.max(1, maxCheck) }).map((_, i) => {
                  const d = i + 1;
                  const success = number % d === 0;
                  return (
                    <CandyTile
                      key={d}
                      label={d}
                      success={success}
                      active={d === candidate}
                      onClick={() => setCandidate(d)}
                    />
                  );
                })}
              </div>
            </div>

            {/* Factor pairs list */}
            <div className="mt-6">
              <p className="text-sm font-semibold mb-2">Factor Pairs</p>
              {pairs.length === 0 ? (
                <p className="text-sm">Type a positive whole number to see factor pairs.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {pairs.map(([a, b]) => (
                    <span key={`${a}-${b}`} className="rounded-2xl bg-emerald-100 px-3 py-1 text-sm font-bold shadow">
                      ({a}, {b})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right column: Subtraction Walk + Quest Mode */}
        <section className="lg:col-span-2 space-y-6">
          {/* Subtraction Walk */}
          <div className="rounded-3xl bg-white/80 backdrop-blur p-5 shadow">
            <SectionTitle icon="🪜" title="Subtraction Walk" subtitle="Test a divisor by taking steps" />

            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className="text-sm font-semibold" htmlFor="cand">Try this number</label>
              <input
                id="cand"
                type="number"
                min={1}
                className="w-28 rounded-xl border border-slate-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                value={candidate}
                onChange={(e) => setCandidate(clamp(toInt(e.target.value || 0), 1, number))}
              />
              <button
                onClick={startWalk}
                className="rounded-xl bg-amber-300 px-3 py-2 font-bold shadow hover:bg-amber-200"
              >
                Take Steps
              </button>
            </div>

            {walk.steps.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold mb-2">Steps</p>
                <ol className="list-decimal pl-6 space-y-1 text-sm">
                  {walk.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
                <div className="mt-3 flex items-center justify-between">
                  <Chip tone={walk.fits ? "good" : "bad"}>
                    {walk.fits ? "Landed on 0 — It fits!" : `Leftover ${walk.remainder} — Not a factor`}
                  </Chip>
                  {walk.fits && (
                    <span className="text-sm">Partner: {number} ÷ {candidate} = <b>{Math.floor(number / candidate)}</b></span>
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 text-xs italic text-slate-700">
              Memory helper: “<b>Add up in groups</b> or <b>take away</b> too — if it fits just right, the factor is true.”
            </div>
          </div>

          {/* Quest Mode */}
          <div className="rounded-3xl bg-white/80 backdrop-blur p-5 shadow">
            <SectionTitle icon="🏰" title="Quest Mode" subtitle="Quick factor quiz" />
            <p className="mt-2 text-sm">Does <b>{quest.questLabel || `${quest.d} go into ${quest.n}`}</b> fit exactly?</p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setQuest((q) => ({ ...q, answered: true, user: true }))}
                className="rounded-xl bg-emerald-300 px-3 py-2 font-bold shadow hover:bg-emerald-200"
              >
                Yes
              </button>
              <button
                onClick={() => setQuest((q) => ({ ...q, answered: true, user: false }))}
                className="rounded-xl bg-rose-300 px-3 py-2 font-bold shadow hover:bg-rose-200"
              >
                No
              </button>
              <button
                onClick={resetQuest}
                className="rounded-xl bg-white px-3 py-2 font-semibold shadow hover:bg-slate-50"
              >
                New Question
              </button>
            </div>
            {quest.answered && (
              <div className="mt-3">
                {quest.user === quest.correct ? (
                  <Chip tone="good">Great! That’s right.</Chip>
                ) : (
                  <Chip tone="bad">Not quite — try the Subtraction Walk.</Chip>
                )}
                <div className="mt-2 text-xs">
                  {quest.correct
                    ? `${quest.d} × ${Math.floor(quest.n / quest.d)} = ${quest.n} (or subtract by ${quest.d} to hit 0)`
                    : `${quest.n} ≡ ${quest.n % quest.d} (mod ${quest.d}) — leftover means not a factor`}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Footer learning bites */}
        <section className="lg:col-span-5">
          <div className="rounded-3xl bg-white/80 backdrop-blur p-5 shadow">
            <SectionTitle icon="📚" title="How To Use FactorLand" />
            <ul className="mt-2 list-disc pl-6 space-y-1 text-sm">
              <li>Pick a number in <b>Factor Finder</b>. Walk the candy tiles up to half the number.</li>
              <li>When you think a number might be a factor, use <b>Subtraction Walk</b> to check — if you land on 0, it fits!</li>
              <li>Factor pairs come in twos. If <b>a</b> fits into <b>n</b>, the partner is <b>n ÷ a</b>.</li>
              <li>Need practice? Jump into <b>Quest Mode</b> for quick questions.</li>
            </ul>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-sky-50 p-3 text-sm">
                <p className="font-bold mb-1">Rhyme</p>
                <p>“Add up in groups or take away too, if it fits just right, the factor is true.”</p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3 text-sm">
                <p className="font-bold mb-1">Tip</p>
                <p>You only need to check up to <b>half</b> the number (or even better: up to the <b>square root</b> for grown‑ups!).</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Printable mini poster */}
      {showPoster && (
        <div ref={posterRef} className="print:block hidden">
          <div className="p-8 text-slate-900">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🍭</span>
              <h1 className="text-3xl font-black">FactorLand — One‑Pager</h1>
            </div>
            <p className="mb-4">Factors are the numbers you can multiply to make another number. Not sure? Add in groups or subtract in steps — if you land on 0, it fits!</p>
            <ol className="list-decimal pl-6 space-y-1">
              <li>Start with <b>1 and your number</b>.</li>
              <li>Try numbers up to <b>half</b> the number.</li>
              <li>Use <b>Subtraction Walk</b>: keep subtracting the tester until you hit 0 or go past.</li>
              <li>Write <b>factor pairs</b> as you go.</li>
            </ol>
            <div className="mt-4 p-4 rounded-2xl bg-emerald-50">
              <p className="font-bold">Rhyme</p>
              <p>“Add up in groups or take away too, if it fits just right, the factor is true.”</p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          @page { size: A4; margin: 0.6in; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  );
}
