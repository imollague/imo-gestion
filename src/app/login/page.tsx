"use client"

import { useState, useSyncExternalStore } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"

// Tema de Año Nuevo: se activa solo del 1 de diciembre al 15 de enero y luego
// la pantalla vuelve sola a su aspecto normal. Para el próximo año, cambiar ANIO.
const ANIO = 2027

function esTemporadaFestiva(hoy = new Date()) {
  const mes = hoy.getMonth() // 0 = enero
  const dia = hoy.getDate()
  return mes === 11 || (mes === 0 && dia <= 15)
}

// Posiciones fijas (sin Math.random) para que el resultado sea estable.
const COPOS = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 4 + ((i * 7) % 6),
  dur: 9 + ((i * 5) % 9),
  delay: -((i * 3) % 14),
  drift: ((i * 11) % 40) - 20,
}))

const ESTRELLAS = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 53) % 100,
  top: (i * 29) % 70,
  delay: -((i * 7) % 5),
}))

const FUEGOS = [
  { left: "14%", top: "22%", color: "#fbbf24", delay: 0 },
  { left: "82%", top: "18%", color: "#f472b6", delay: 1.4 },
  { left: "68%", top: "58%", color: "#60a5fa", delay: 2.6 },
  { left: "24%", top: "64%", color: "#34d399", delay: 3.8 },
]

const CHISPAS = Array.from({ length: 14 }, (_, i) => i * (360 / 14))

function FondoFestivo() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <style>{`
        @keyframes nv-caer { 0% { transform: translate3d(0,-10vh,0); opacity: 0 } 10% { opacity: .9 } 100% { transform: translate3d(var(--drift),110vh,0); opacity: .9 } }
        @keyframes nv-titilar { 0%,100% { opacity: .15; transform: scale(.7) } 50% { opacity: 1; transform: scale(1) } }
        @keyframes nv-chispa { 0% { transform: rotate(var(--a)) translateX(0) scale(1); opacity: 1 } 70% { opacity: 1 } 100% { transform: rotate(var(--a)) translateX(64px) scale(.3); opacity: 0 } }
        @keyframes nv-brillo { 0%,100% { background-position: 0% 50% } 50% { background-position: 100% 50% } }
        .nv-copo { position: absolute; top: 0; border-radius: 9999px; background: #fff; animation: nv-caer linear infinite; }
        .nv-estrella { position: absolute; width: 3px; height: 3px; border-radius: 9999px; background: #fef3c7; animation: nv-titilar 3.5s ease-in-out infinite; }
        .nv-fuego { position: absolute; width: 0; height: 0; }
        .nv-chispa { position: absolute; left: 0; top: 0; width: 5px; height: 5px; margin: -2px; border-radius: 9999px; opacity: 0; animation: nv-chispa 4.8s ease-out infinite; }
        .nv-anio { background: linear-gradient(90deg, #fde68a, #f59e0b, #fef3c7, #f59e0b, #fde68a); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 1px #92400e; animation: nv-brillo 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .nv-copo, .nv-estrella, .nv-chispa, .nv-anio { animation: none !important; }
          .nv-chispa { opacity: .8; transform: rotate(var(--a)) translateX(40px); }
        }
      `}</style>

      {ESTRELLAS.map((e, i) => (
        <span key={`e${i}`} className="nv-estrella" style={{ left: `${e.left}%`, top: `${e.top}%`, animationDelay: `${e.delay}s` }} />
      ))}

      {FUEGOS.map((f, i) => (
        <div key={`f${i}`} className="nv-fuego" style={{ left: f.left, top: f.top }}>
          {CHISPAS.map((a) => (
            <span
              key={a}
              className="nv-chispa"
              style={{ background: f.color, boxShadow: `0 0 8px ${f.color}`, animationDelay: `${f.delay}s`, ["--a" as string]: `${a}deg` }}
            />
          ))}
        </div>
      ))}

      {COPOS.map((c, i) => (
        <span
          key={`c${i}`}
          className="nv-copo"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
            ["--drift" as string]: `${c.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  // En el servidor es false; en el navegador se calcula con la fecha real (sin desfase de hidratación).
  const festivo = useSyncExternalStore(() => () => {}, () => esTemporadaFestiva(), () => false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError(result.error === "CredentialsSignin" ? "Usuario o contraseña incorrectos" : result.error)
      setLoading(false)
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 relative ${
        festivo ? "bg-gradient-to-b from-slate-950 via-indigo-950 to-blue-900" : "bg-gray-100"
      }`}
    >
      {festivo && <FondoFestivo />}

      <div className={`relative p-8 rounded-lg shadow-md w-full max-w-md ${festivo ? "bg-white/95 backdrop-blur shadow-2xl ring-1 ring-amber-300/40" : "bg-white"}`}>
        <div className="text-center mb-8">
          {festivo && (
            <>
              <p className="text-3xl leading-none mb-2" aria-hidden="true">🎆 🥂 🎇</p>
              <p className="nv-anio text-3xl font-extrabold tracking-wide">¡Feliz año nuevo {ANIO}!</p>
              <p className="text-xs text-amber-700 mt-1 mb-4">Que sea un gran año para Ollagüe</p>
            </>
          )}
          <h1 className="text-2xl font-bold text-gray-800">Sistema IMO</h1>
          <p className="text-gray-500 text-sm mt-1">Municipalidad de Ollagüe</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 ${festivo ? "focus:ring-amber-400" : "focus:ring-blue-500"}`}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 ${festivo ? "focus:ring-amber-400" : "focus:ring-blue-500"}`}
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white py-2 rounded-md disabled:opacity-50 transition-colors ${
              festivo ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 font-medium" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  )
}
