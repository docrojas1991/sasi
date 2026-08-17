import { useState, useEffect } from "react";
import { I } from "../components/icons";
import { useStore } from "../lib/store";
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged, type FirebaseUser } from "../lib/firebase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { enter, toast, createTenant } = useStore();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // New tenant signup state
  const [bizName, setBizName] = useState("");
  const [bizCategory, setBizCategory] = useState("Restaurante");
  const [bizCity, setBizCity] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      toast(`¡Bienvenido con Google, ${user.displayName || user.email}!`);
      
      if (user.email === "alex@vixoradigital.com" || user.email?.includes("admin")) {
        enter("admin");
      } else {
        enter("tenant", "t_01");
      }
      onClose();
    } catch (error: any) {
      console.error("Firebase Google Auth Error:", error);
      toast(`Error al autenticar con Google: ${error.message || "Intenta nuevamente"}`);
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    if (email.includes("admin") || email === "alex@vixoradigital.com") {
      enter("admin");
      toast("¡Bienvenido Super Admin Alex!");
    } else {
      enter("tenant", "t_01");
      toast(`Sesión iniciada como ${email}`);
    }
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !signupEmail.trim()) return;

    const slug = bizName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newT = createTenant({
      name: bizName.trim(),
      slug,
      category: bizCategory,
      city: bizCity.trim() || "Madrid",
      owner: ownerName.trim() || "Propietario",
      email: signupEmail.trim(),
      planId: "pro",
    });

    enter("tenant", newT.id);
    toast(`¡Negocio '${newT.name}' creado e iniciado con plantilla Obsidian Violet Pro!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-ink/80 backdrop-blur-md anim-fade-up">
      <div className="bg-card border border-line rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)] relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-mut hover:text-white rounded-lg hover:bg-paper/50 transition-colors"
        >
          <I name="close" className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-moss/20 border border-mint/30 text-mint mx-auto flex items-center justify-center font-bold mb-3">
            <I name="user" className="w-5 h-5" />
          </div>
          <h3 className="text-2xl font-bold text-[#e7e0ed]">
            {tab === "login" ? "Iniciar Sesión en Telar" : "Crear Tu Negocio SaaS"}
          </h3>
          <p className="text-xs text-[#cbc3d7] mt-1">
            Autenticación Segura con Firebase y Google Sign-in
          </p>
        </div>

        {/* Google Sign-in Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loadingGoogle}
          className="w-full py-3 px-4 mb-5 rounded-xl font-semibold text-xs bg-paper border border-line hover:border-mint/50 hover:bg-pine text-tx flex items-center justify-center gap-3 transition-all shadow-sm active:scale-[0.99]"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>{loadingGoogle ? "Conectando con Google..." : "Continuar con Google"}</span>
        </button>

        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-line" />
          <span className="px-3 text-[11px] font-mono text-mut/80 uppercase">O con credenciales</span>
          <div className="flex-1 border-t border-line" />
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-paper border border-line rounded-xl p-1 mb-5">
          <button
            onClick={() => setTab("login")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === "login" ? "bg-moss text-white shadow-lift" : "text-mut hover:text-white"
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            onClick={() => setTab("register")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === "register" ? "bg-moss text-white shadow-lift" : "text-mut hover:text-white"
            }`}
          >
            Nuevo Registro
          </button>
        </div>

        {/* Login Form */}
        {tab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1.5">
                Correo Electrónico
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu-email@empresa.com"
                className="w-full bg-[#0f0d15] border border-line rounded-xl px-4 py-3 text-sm text-[#e7e0ed] outline-none focus:border-moss transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0f0d15] border border-line rounded-xl px-4 py-3 text-sm text-[#e7e0ed] outline-none focus:border-moss transition-colors"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-moss text-white hover:bg-leaf shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all active:scale-[0.98] mt-2"
            >
              Entrar al Panel →
            </button>
          </form>
        ) : (
          /* Register Form */
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1">
                Nombre Comercial del Negocio
              </label>
              <input
                type="text"
                required
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                placeholder="Ej. Clínica Dental Sonrisa"
                className="w-full bg-[#0f0d15] border border-line rounded-xl px-3.5 py-2.5 text-sm text-[#e7e0ed] outline-none focus:border-moss"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1">
                  Categoría
                </label>
                <select
                  value={bizCategory}
                  onChange={(e) => setBizCategory(e.target.value)}
                  className="w-full bg-[#0f0d15] border border-line rounded-xl px-3 py-2.5 text-xs text-[#e7e0ed] outline-none focus:border-moss cursor-pointer"
                >
                  <option value="Restaurante" className="bg-card">Restaurante</option>
                  <option value="Salud & Bienestar" className="bg-card">Salud / Clínica</option>
                  <option value="Moda & Boutique" className="bg-card">Moda / Boutique</option>
                  <option value="Servicios Técnico / IT" className="bg-card">Tecnología / Servicios</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  required
                  value={bizCity}
                  onChange={(e) => setBizCity(e.target.value)}
                  placeholder="Ej. Madrid"
                  className="w-full bg-[#0f0d15] border border-line rounded-xl px-3 py-2.5 text-sm text-[#e7e0ed] outline-none focus:border-moss"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1">
                Tu Nombre (Dueño/Admin)
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Ej. Carlos García"
                className="w-full bg-[#0f0d15] border border-line rounded-xl px-3.5 py-2.5 text-sm text-[#e7e0ed] outline-none focus:border-moss"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-mut font-bold mb-1">
                Email de Registro
              </label>
              <input
                type="email"
                required
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder="carlos@negocio.es"
                className="w-full bg-[#0f0d15] border border-line rounded-xl px-3.5 py-2.5 text-sm text-[#e7e0ed] outline-none focus:border-moss"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-moss text-white hover:bg-leaf shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all active:scale-[0.98] mt-2"
            >
              Crear Sitio Web Pro →
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
