import { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, ShieldAlert, ShieldCheck, Loader2, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { checkPasswordLeak, type LeakCheckResult } from "@/lib/crypto/leakcheck";

function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#F0F0F0", "#8BA4FF", "#34D399", "#FBBF24", "#F87171", "#A78BFA"];
    const particles: {
      x: number; y: number; r: number; color: string;
      vx: number; vy: number; rot: number; vr: number; opacity: number;
    }[] = [];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 4 + 2,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        opacity: 1
      });
    }

    let frame: number;
    const start = performance.now();

    const draw = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vr;
        p.opacity = Math.max(0, 1 - elapsed / 2800);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6);
        ctx.restore();
      });

      if (elapsed < 3000) {
        frame = requestAnimationFrame(draw);
      }
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}

export function LeakChecker() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LeakCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const check = async () => {
    if (!password) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setShowConfetti(false);

    try {
      const r = await checkPasswordLeak(password);
      setResult(r);
      if (!r.breached) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3200);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-5 relative">
      {showConfetti && <Confetti />}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-5"
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
            <Lock size={16} strokeWidth={1.8} className="text-[var(--text)]" />
          </div>
          <div>
            <h2 className="text-[15px] font-medium text-[var(--text)]">Verificar Fugas</h2>
            <p className="text-[12.5px] text-[var(--text-faint)] mt-0.5">
              k-anonimato · a password nunca sai do seu computador
            </p>
          </div>
        </div>
      </motion.div>

      {/* Input Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] font-semibold mb-3">
          Password a verificar
        </p>

        <div className="relative mb-5">
          <input
            type={visible ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && check()}
            placeholder="Introduza a password…"
            className="w-full h-14 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]
                       px-4 pr-12 text-[15px] font-mono text-[var(--text)]
                       placeholder:text-[var(--text-faint)]
                       focus:outline-none focus:border-[var(--border-hover)]
                       transition-colors duration-150"
          />
          <button
            onClick={() => setVisible((v) => !v)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2
                       h-8 w-8 rounded-lg flex items-center justify-center
                       text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-white/[0.04]
                       transition-all duration-150"
          >
            {visible ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
          </button>
        </div>

        <button
          onClick={check}
          disabled={loading || !password}
          className="w-full h-12 rounded-xl flex items-center justify-center gap-2.5
                     bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-[14px]
                     hover:bg-[var(--accent-hover)] active:scale-[0.985]
                     disabled:opacity-40 disabled:pointer-events-none
                     transition-all duration-150"
        >
          {loading ? (
            <>
              <Loader2 size={16} strokeWidth={2} className="animate-spin" />
              A verificar…
            </>
          ) : (
            "Verificar fuga de dados"
          )}
        </button>

        <p className="text-[11.5px] text-[var(--text-faint)] mt-4 text-center leading-relaxed">
          Apenas os 5 primeiros caracteres do hash SHA-1 são enviados (k-anonimato).
          <br />A password nunca sai do seu computador.
        </p>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-5"
          >
            <p className="text-[13.5px] text-[var(--text)]">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`rounded-2xl border p-6 flex items-start gap-4 ${
              result.breached
                ? "border-[var(--danger)]/30 bg-[var(--danger-soft)]"
                : "border-[var(--success)]/30 bg-[var(--success-soft)]"
            }`}
          >
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
              result.breached
                ? "bg-[var(--danger)]/15"
                : "bg-[var(--success)]/15"
            }`}>
              {result.breached ? (
                <ShieldAlert size={22} strokeWidth={1.8} className="text-[var(--danger)]" />
              ) : (
                <ShieldCheck size={22} strokeWidth={1.8} className="text-[var(--success)]" />
              )}
            </div>

            <div className="min-w-0 pt-0.5">
              <p className="text-[15.5px] font-semibold text-[var(--text)]">
                {result.breached ? "Password comprometida" : "Nenhuma fuga encontrada"}
              </p>
              <p className="text-[13.5px] text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                {result.breached ? (
                  <>
                    Encontrada em{" "}
                    <span className="font-mono tabular-nums text-[var(--text)]">
                      {result.count.toLocaleString("pt-PT")}
                    </span>{" "}
                    fugas de dados conhecidas. Recomendamos alterá-la imediatamente.
                  </>
                ) : (
                  "Esta password não consta nas bases de dados públicas de fugas conhecidas. Pode respirar de alívio."
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}