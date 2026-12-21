"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";

type ShowWinner = {
  winner_trainee_id: string;
  winner_training_record_number: string;
  prize_name: string | null;
  prize_amount: number | null;
  prize_unit: string | null;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vr: number;
  life: number;
  shape: number;
};

const COLORS = [
  "#e5bb76",
  "#ffffff",
  "#f4d58d",
  "#7fd1c7",
  "#f28b82",
  "#8ab4f8",
  "#c58af9",
];

export default function WinnerShow({
  winners,
  onClose,
}: {
  winners: ShowWinner[];
  onClose: () => void;
}) {
  const [started, setStarted] =
    useState(false);
  const [revealed, setRevealed] =
    useState(0);
  const [muted, setMuted] =
    useState(false);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(
      null
    );
  const particlesRef = useRef<
    Particle[]
  >([]);
  const rafRef = useRef<number>(0);
  const audioRef =
    useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  const timersRef = useRef<
    ReturnType<typeof setTimeout>[]
  >([]);

  const total = winners.length;
  const finished =
    started && revealed >= total;

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  /* ---------- الصوت (يُولَّد مباشرة، بدون ملفات) ---------- */

  const getCtx = useCallback(() => {
    if (!audioRef.current) {
      try {
        const Ctor =
          window.AudioContext ||
          (
            window as unknown as {
              webkitAudioContext: typeof AudioContext;
            }
          ).webkitAudioContext;

        audioRef.current =
          new Ctor();
      } catch {
        return null;
      }
    }

    if (
      audioRef.current.state ===
      "suspended"
    ) {
      audioRef.current
        .resume()
        .catch(() => {});
    }

    return audioRef.current;
  }, []);

  const playTone = useCallback(
    (
      freq: number,
      start: number,
      dur: number,
      type: OscillatorType,
      vol: number
    ) => {
      const ctx = getCtx();

      if (!ctx || mutedRef.current)
        return;

      const t = ctx.currentTime + start;
      const osc =
        ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(
        0.0001,
        t
      );
      gain.gain.exponentialRampToValueAtTime(
        vol,
        t + 0.01
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        t + dur
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    },
    [getCtx]
  );

  const playDing = useCallback(() => {
    playTone(988, 0, 0.35, "sine", 0.18);
    playTone(1480, 0.06, 0.45, "sine", 0.12);
  }, [playTone]);

  const playFanfare = useCallback(() => {
    const notes = [523, 659, 784, 1047];

    notes.forEach((f, i) => {
      playTone(f, i * 0.13, 0.5, "triangle", 0.2);
    });

    [523, 659, 784, 1047].forEach((f) =>
      playTone(f, 0.6, 1.4, "triangle", 0.12)
    );
  }, [playTone]);

  const playApplause = useCallback(
    (seconds: number) => {
      const ctx = getCtx();

      if (!ctx || mutedRef.current)
        return;

      const buffer = ctx.createBuffer(
        1,
        ctx.sampleRate * 0.08,
        ctx.sampleRate
      );
      const data =
        buffer.getChannelData(0);

      for (
        let i = 0;
        i < data.length;
        i++
      ) {
        data[i] =
          (Math.random() * 2 - 1) *
          Math.pow(
            1 - i / data.length,
            2.2
          );
      }

      const claps = Math.floor(
        seconds * 38
      );

      for (let i = 0; i < claps; i++) {
        const progress = i / claps;
        // يبدأ متصاعدًا ثم يخفت
        const envelope =
          progress < 0.2
            ? progress / 0.2
            : 1 -
              (progress - 0.2) / 0.8;

        const when =
          ctx.currentTime +
          Math.random() * seconds;

        const src =
          ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value =
          0.8 + Math.random() * 0.6;

        const filter =
          ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value =
          1200 + Math.random() * 2200;
        filter.Q.value = 0.9;

        const gain = ctx.createGain();
        gain.gain.value =
          (0.15 +
            Math.random() * 0.25) *
          Math.max(0.15, envelope);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(when);
      }
    },
    [getCtx]
  );

  /* ---------- قصاصات الاحتفال ---------- */

  const burst = useCallback(
    (
      cx: number,
      cy: number,
      count: number,
      power = 1
    ) => {
      for (let i = 0; i < count; i++) {
        const angle =
          Math.random() * Math.PI * 2;
        const speed =
          (4 + Math.random() * 9) *
          power;

        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy:
            Math.sin(angle) * speed -
            4 * power,
          size: 6 + Math.random() * 8,
          color:
            COLORS[
              Math.floor(
                Math.random() *
                  COLORS.length
              )
            ],
          rot:
            Math.random() *
            Math.PI *
            2,
          vr:
            (Math.random() - 0.5) *
            0.4,
          life: 1,
          shape: Math.floor(
            Math.random() * 3
          ),
        });
      }
    },
    []
  );

  const rain = useCallback(
    (count: number) => {
      const w = window.innerWidth;

      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: Math.random() * w,
          y: -20 - Math.random() * 200,
          vx:
            (Math.random() - 0.5) * 3,
          vy: 2 + Math.random() * 4,
          size: 6 + Math.random() * 8,
          color:
            COLORS[
              Math.floor(
                Math.random() *
                  COLORS.length
              )
            ],
          rot:
            Math.random() *
            Math.PI *
            2,
          vr:
            (Math.random() - 0.5) *
            0.3,
          life: 1.4,
          shape: Math.floor(
            Math.random() * 3
          ),
        });
      }
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx2d =
      canvas.getContext("2d");

    if (!ctx2d) return;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height =
        window.innerHeight;
    }

    resize();
    window.addEventListener(
      "resize",
      resize
    );

    function frame() {
      if (!canvas || !ctx2d) return;

      ctx2d.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      particlesRef.current =
        particlesRef.current.filter(
          (p) =>
            p.life > 0 &&
            p.y < canvas.height + 40
        );

      for (const p of particlesRef.current) {
        p.vy += 0.18;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 0.004;

        ctx2d.save();
        ctx2d.translate(p.x, p.y);
        ctx2d.rotate(p.rot);
        ctx2d.globalAlpha = Math.min(
          1,
          p.life
        );
        ctx2d.fillStyle = p.color;

        if (p.shape === 0) {
          ctx2d.fillRect(
            -p.size / 2,
            -p.size / 4,
            p.size,
            p.size / 2
          );
        } else if (p.shape === 1) {
          ctx2d.beginPath();
          ctx2d.arc(
            0,
            0,
            p.size / 2.5,
            0,
            Math.PI * 2
          );
          ctx2d.fill();
        } else {
          ctx2d.beginPath();
          ctx2d.moveTo(0, -p.size / 2);
          ctx2d.lineTo(
            p.size / 2,
            p.size / 2
          );
          ctx2d.lineTo(
            -p.size / 2,
            p.size / 2
          );
          ctx2d.closePath();
          ctx2d.fill();
        }

        ctx2d.restore();
      }

      rafRef.current =
        requestAnimationFrame(frame);
    }

    rafRef.current =
      requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(
        rafRef.current
      );
      window.removeEventListener(
        "resize",
        resize
      );
    };
  }, []);

  /* ---------- سير العرض ---------- */

  function clearTimers() {
    timersRef.current.forEach(
      clearTimeout
    );
    timersRef.current = [];
  }

  useEffect(() => {
    return () => {
      clearTimers();

      audioRef.current
        ?.close()
        .catch(() => {});
    };
  }, []);

  function celebrateFinish() {
    playFanfare();
    playApplause(6);

    const w = window.innerWidth;
    const h = window.innerHeight;

    burst(w * 0.2, h * 0.6, 120, 1.3);
    burst(w * 0.8, h * 0.6, 120, 1.3);
    burst(w * 0.5, h * 0.4, 160, 1.5);
    rain(160);

    timersRef.current.push(
      setTimeout(() => rain(120), 1500),
      setTimeout(() => rain(120), 3000)
    );
  }

  function revealNext(index: number) {
    if (index > total) return;

    setRevealed(index);

    playDing();

    const w = window.innerWidth;
    const h = window.innerHeight;

    burst(
      w * (0.2 + Math.random() * 0.6),
      h * (0.3 + Math.random() * 0.3),
      30
    );

    if (index === total) {
      timersRef.current.push(
        setTimeout(
          celebrateFinish,
          500
        )
      );

      return;
    }

    // أسرع كلما زاد العدد حتى لا يطول العرض
    const gap =
      total <= 10
        ? 1400
        : total <= 30
        ? 900
        : 500;

    timersRef.current.push(
      setTimeout(
        () => revealNext(index + 1),
        gap
      )
    );
  }

  function start() {
    getCtx();
    setStarted(true);
    setRevealed(0);

    timersRef.current.push(
      setTimeout(
        () => revealNext(1),
        600
      )
    );
  }

  function revealAll() {
    clearTimers();
    setRevealed(total);
    celebrateFinish();
  }

  function replay() {
    clearTimers();
    particlesRef.current = [];
    setRevealed(0);
    setStarted(true);

    timersRef.current.push(
      setTimeout(
        () => revealNext(1),
        600
      )
    );
  }

  const first = winners[0];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] overflow-y-auto bg-gradient-to-b from-[#0b2236] via-[#1d3540] to-[#16406a]"
    >
      <style>{`
        @keyframes ws-pop {
          0% { transform: scale(0.2) rotate(-8deg); opacity: 0; }
          60% { transform: scale(1.12) rotate(2deg); opacity: 1; }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }
        @keyframes ws-glow {
          0%,100% { box-shadow: 0 0 0 rgba(229,187,118,0); }
          50% { box-shadow: 0 0 28px rgba(229,187,118,0.55); }
        }
        @keyframes ws-float {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .ws-card { animation: ws-pop .6s cubic-bezier(.2,.9,.3,1.2) both, ws-glow 2.4s ease-in-out .6s 2; }
        .ws-title { animation: ws-float 3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ws-card, .ws-title { animation: none; }
        }
      `}</style>

      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[110]"
      />

      <button
        type="button"
        onClick={() =>
          setMuted((m) => !m)
        }
        className="fixed left-4 top-4 z-[120] rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
        aria-label={
          muted
            ? "تشغيل الصوت"
            : "كتم الصوت"
        }
      >
        {muted ? (
          <VolumeX size={22} />
        ) : (
          <Volume2 size={22} />
        )}
      </button>

      <div className="relative z-[105] mx-auto max-w-[1300px] px-4 py-10 text-center text-white sm:px-8">
        <Sparkles
          size={46}
          className="ws-title mx-auto text-[#e3c27e]"
        />

        <h2 className="mt-4 text-4xl font-bold sm:text-6xl">
          {finished
            ? "مبروك للفائزات 🎉"
            : "السحب على الجوائز"}
        </h2>

        {first?.prize_name && (
          <div className="mx-auto mt-6 inline-block rounded-2xl border border-[#e3c27e]/40 bg-white/10 px-8 py-4">
            <p className="text-sm text-white/60">
              الجائزة
            </p>

            <p className="mt-1 text-2xl font-bold text-[#f4d58d] sm:text-3xl">
              {first.prize_name}

              {first.prize_amount !==
                null &&
                ` — ${first.prize_amount} ${
                  first.prize_unit ??
                  ""
                }`}
            </p>
          </div>
        )}

        {!started ? (
          <div className="mt-14">
            <p className="text-lg text-white/70">
              عدد الفائزات:{" "}
              <strong className="text-white">
                {total}
              </strong>
            </p>

            <button
              type="button"
              onClick={start}
              className="mt-8 rounded-3xl bg-[#e3c27e] px-14 py-6 text-2xl font-bold text-[#1d3540] shadow-xl transition hover:scale-105"
            >
              🎁 ابدئي الكشف عن الفائزات
            </button>

            <div className="mt-6">
              <button
                type="button"
                onClick={onClose}
                className="text-sm text-white/50 underline"
              >
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-6 text-lg text-white/70">
              {finished
                ? `الفائزات (${total}) بأرقام سجلاتهن التدريبية`
                : `يتم الكشف… ${revealed} من ${total}`}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {winners
                .slice(0, revealed)
                .map((w, i) => (
                  <div
                    key={
                      w.winner_trainee_id
                    }
                    className="ws-card rounded-2xl border border-[#e3c27e]/40 bg-white/10 px-3 py-5 backdrop-blur"
                  >
                    <Trophy
                      size={22}
                      className="mx-auto text-[#e3c27e]"
                    />

                    <p className="mt-2 text-[11px] text-white/50">
                      الفائزة {i + 1}
                    </p>

                    <p
                      dir="ltr"
                      className="mt-1 text-xl font-extrabold tracking-wider text-white sm:text-2xl"
                    >
                      {
                        w.winner_training_record_number
                      }
                    </p>
                  </div>
                ))}
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {!finished && (
                <button
                  type="button"
                  onClick={revealAll}
                  className="rounded-2xl bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
                >
                  إظهار الكل الآن
                </button>
              )}

              {finished && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playApplause(4);
                      burst(
                        window.innerWidth /
                          2,
                        window.innerHeight /
                          2,
                        140,
                        1.4
                      );
                      rain(100);
                    }}
                    className="rounded-2xl bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
                  >
                    👏 تصفيق وقصاصات
                  </button>

                  <button
                    type="button"
                    onClick={replay}
                    className="rounded-2xl bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
                  >
                    إعادة العرض
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-2xl bg-[#e3c27e] px-10 py-3 text-base font-bold text-[#1d3540]"
                  >
                    إنهاء عرض النتائج
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
