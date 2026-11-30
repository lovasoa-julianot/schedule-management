import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { Link, useLocation } from "react-router-dom";
import api from "../../hooks/api";
import Logo from "../../assets/calendar.png";
import Office from "../../assets/espace-de-travail.png";
import { Mail, Lock, ArrowLeft, Info } from "lucide-react";

const swalTheme = {
  backdrop: "rgba(25, 37, 108, 0.35)",
  confirmButtonColor: "#19256c",
};

export default function ForgotPassword() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [emailVerified, setEmailVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFirstLogin, setIsFirstLogin] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const type = params.get("type");
    const firstLogin = type === "first-login";
    setIsFirstLogin(firstLogin);
    document.title = firstLogin
      ? "Activation de compte - SchedConnect"
      : "Réinitialisation - SchedConnect";
  }, [location]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();

    if (!form.email) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Erreur",
        text: "Veuillez saisir votre email !",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Erreur",
        text: "Veuillez saisir un email valide !",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/verify-email", {
        email: form.email,
      });

      if (response.data.success) {
        setEmailVerified(true);
        if (isFirstLogin) {
          Swal.fire({
            ...swalTheme,
            icon: "success",
            title: "Email vérifié",
            text: "Bienvenue ! Veuillez créer votre mot de passe pour activer votre compte.",
          });
        } else {
          Swal.fire({
            ...swalTheme,
            icon: "success",
            title: "Email vérifié",
            text: `Ravis de vous voir ${response.data.user?.name || ""}, vous pouvez maintenant réinitialiser votre mot de passe.`,
          });
        }
      } else {
        Swal.fire({
          ...swalTheme,
          icon: "error",
          title: "Email non trouvé",
          text:
            response.data.message ||
            "Cet email n'existe pas dans notre système.",
        });
      }
    } catch (error) {
      let errorMessage = "Erreur lors de la vérification de l'email";
      if (error.response?.status === 404) {
        errorMessage = "Cet email n'existe pas dans notre système.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Erreur",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!form.password || form.password.length < 6) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Erreur",
        text: "Le mot de passe doit contenir au moins 6 caractères !",
      });
      return;
    }

    if (form.password !== form.confirmPassword) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Erreur",
        text: "Les mots de passe ne correspondent pas !",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/reset-password", {
        email: form.email,
        password: form.password,
        password_confirmation: form.confirmPassword,
      });

      if (response.data.success) {
        if (isFirstLogin) {
          Swal.fire({
            ...swalTheme,
            icon: "success",
            title: "Compte activé !",
            text: "Votre compte a été activé avec succès. Vous pouvez maintenant vous connecter.",
          }).then(() => {
            window.location.href = "/login";
          });
        } else {
          Swal.fire({
            ...swalTheme,
            icon: "success",
            title: "Succès",
            text: "Votre mot de passe a été réinitialisé avec succès !",
          }).then(() => {
            window.location.href = "/login";
          });
        }
      } else {
        Swal.fire({
          ...swalTheme,
          icon: "error",
          title: "Erreur",
          text: response.data.message || "Erreur lors de la réinitialisation",
        });
      }
    } catch (error) {
      let errorMessage = "Erreur lors de la réinitialisation";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        const errors = Object.values(error.response.data.errors).flat();
        errorMessage = errors.join(", ");
      }

      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Erreur",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const pageTitle = isFirstLogin
    ? "Activation de compte"
    : "Réinitialisation du mot de passe";

  return (
    <div
      style={{ backgroundColor: "#f5f7fc" }}
      className="flex items-center justify-center min-h-screen px-4 py-8 font-sans"
    >
      <div
        style={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0" }}
        className="flex w-full max-w-4xl rounded-3xl overflow-hidden shadow-xl border"
      >
        {/* Formulaire GAUCHE */}
        <div className="flex w-full md:w-1/2 items-center justify-center p-8 sm:p-11">
          <div className="w-full max-w-md">
            <div className="flex flex-col items-center mb-6 text-center">
              <img
                src={"/logo.png"}
                alt="SchedConnect"
                className="w-20 h-20 mb-3 object-contain"
              />
              <span
                style={{ color: "#19256c" }}
                className="font-extrabold text-3xl tracking-tight"
              >
                Sched<span style={{ color: "#dea400" }}>Connect</span>
              </span>
              <h2
                style={{ color: "#64748b" }}
                className="text-sm mt-1.5"
              >
                {pageTitle}
              </h2>
            </div>

            {!emailVerified ? (
              <form onSubmit={handleVerifyEmail} className="space-y-4">
                <div>
                  <label
                    style={{ color: "#19256c" }}
                    className="block mb-1.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Adresse Email
                  </label>
                  <div className="relative">
                    <div
                      style={{ color: "#64748b" }}
                      className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none"
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      style={{
                        backgroundColor: "#f5f7fc",
                        borderColor: "#e2e8f0",
                        color: "#19256c",
                      }}
                      className="border text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-[#19256c]/15 focus:border-[#19256c] focus:bg-white block w-full ps-10 p-3 transition-all"
                      placeholder="exemple@gmail.com"
                    />
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#f5f7fc",
                    borderColor: "#e2e8f0",
                  }}
                  className="p-3.5 border rounded-2xl flex items-start gap-2.5"
                >
                  <Info
                    style={{ color: "#dea400" }}
                    className="w-4 h-4 shrink-0 mt-0.5"
                  />
                  <p
                    style={{ color: "#64748b" }}
                    className="text-xs leading-relaxed"
                  >
                    <span style={{ color: "#19256c" }} className="font-bold">
                      Information :{" "}
                    </span>
                    {isFirstLogin
                      ? "Saisissez l'email fourni par votre administrateur pour activer votre accès."
                      : "Saisissez votre email enregistré pour vérifier votre compte et définir un nouveau mot de passe."}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: "#19256c", color: "#ffffff" }}
                  className="w-full font-semibold hover:opacity-95 rounded-xl text-sm py-3 text-center shadow-md shadow-[#19256c]/20 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? "Vérification..."
                    : isFirstLogin
                      ? "Vérifier mon compte"
                      : "Vérifier mon email"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label
                    style={{ color: "#19256c" }}
                    className="block mb-1.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Adresse Email
                  </label>
                  <div className="relative">
                    <div
                      style={{ color: "#64748b" }}
                      className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none"
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      disabled
                      style={{
                        backgroundColor: "#f5f7fc",
                        borderColor: "#e2e8f0",
                        color: "#64748b",
                      }}
                      className="border text-sm rounded-xl block w-full ps-10 p-3 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label
                    style={{ color: "#19256c" }}
                    className="block mb-1.5 text-xs font-bold uppercase tracking-wider"
                  >
                    {isFirstLogin
                      ? "Créer un mot de passe"
                      : "Nouveau mot de passe"}
                  </label>
                  <div className="relative">
                    <div
                      style={{ color: "#64748b" }}
                      className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none"
                    >
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      disabled={loading}
                      required
                      placeholder="••••••••"
                      style={{
                        backgroundColor: "#f5f7fc",
                        borderColor: "#e2e8f0",
                        color: "#19256c",
                      }}
                      className="border text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-[#19256c]/15 focus:border-[#19256c] focus:bg-white block w-full ps-10 p-3 transition-all"
                    />
                  </div>
                  <p style={{ color: "#64748b" }} className="text-[11px] mt-1">
                    Minimum 6 caractères
                  </p>
                </div>

                <div>
                  <label
                    style={{ color: "#19256c" }}
                    className="block mb-1.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Confirmer le mot de passe
                  </label>
                  <div className="relative">
                    <div
                      style={{ color: "#64748b" }}
                      className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none"
                    >
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      disabled={loading}
                      required
                      placeholder="••••••••"
                      style={{
                        backgroundColor: "#f5f7fc",
                        borderColor: "#e2e8f0",
                        color: "#19256c",
                      }}
                      className="border text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-[#19256c]/15 focus:border-[#19256c] focus:bg-white block w-full ps-10 p-3 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: "#19256c", color: "#ffffff" }}
                  className="w-full font-semibold hover:opacity-95 rounded-xl text-sm py-3 text-center shadow-md shadow-[#19256c]/20 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? "Traitement..."
                    : isFirstLogin
                      ? "Activer mon compte"
                      : "Réinitialiser"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmailVerified(false);
                    setForm({ email: "", password: "", confirmPassword: "" });
                  }}
                  disabled={loading}
                  style={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    color: "#19256c",
                  }}
                  className="w-full py-2.5 border font-semibold text-sm rounded-xl hover:bg-[#f5f7fc] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Retour
                </button>
              </form>
            )}

            <p
              style={{ color: "#64748b" }}
              className="mt-6 text-center text-xs"
            >
              {isFirstLogin ? "Déjà un compte ? " : "Retour à la "}
              <Link
                to="/login"
                style={{ color: "#dea400" }}
                className="font-bold hover:underline"
              >
                {isFirstLogin ? "Se connecter" : "Page de connexion"}
              </Link>
            </p>
          </div>
        </div>

        {/* Visuel DROITE */}
        <div
          style={{ backgroundColor: "#19256c" }}
          className="hidden md:flex w-1/2 relative justify-center items-center p-12 overflow-hidden"
        >
          <div
            style={{ backgroundColor: "#dea400" }}
            className="w-72 h-72 rounded-full opacity-10 blur-3xl absolute -top-16 -right-16 pointer-events-none"
          />
          <div className="relative z-10 flex flex-col items-center text-center">
            <img
              src={Office}
              alt="Workspace"
              className="w-60 h-60 object-contain drop-shadow-xl mb-6"
            />
            <span
              style={{
                backgroundColor: "rgba(222, 164, 0, 0.16)",
                color: "#dea400",
              }}
              className="text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3"
            >
              Sécurité et accès
            </span>
            <h3 style={{ color: "#ffffff" }} className="font-bold text-lg">
              Sécurité et Accès Simplifiés
            </h3>
            <p className="text-indigo-100/80 text-xs mt-2 max-w-xs leading-relaxed">
              Gérez l&apos;activation de vos accès administratifs et récupérez
              votre compte en toute sécurité.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
