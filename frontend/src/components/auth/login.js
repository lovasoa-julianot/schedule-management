import { Link, useNavigate } from "react-router-dom";
import Office from "../../assets/espace-de-travail.png";
import { useEffect, useState } from "react";
import { XCircle, Mail, Lock } from "lucide-react";
import api from "../../hooks/api";

const Login = ({ setIsAuthentificated }) => {
  const [showAlert, setShowAlert] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState({
    email: "",
    mdp: "",
    client: "web",
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Connexion - SchedConnect";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const rep = await api.post("/user/login", user);
      if (rep.data) {
        setTimeout(() => {
          setIsAuthentificated(true);
          navigate("/dashboard");
          setLoading(false);
        }, 1500);
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
      if (err.response) {
        setError(err.response.data);
      } else {
        setError(err.message);
      }
      setShowAlert(true);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div
      style={{ backgroundColor: "#f5f7fc" }}
      className="flex items-center justify-center min-h-screen px-4 py-8 font-sans"
    >
      {/* Modal d'erreur */}
      {showAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#19256c]/40 backdrop-blur-xs px-4">
          <div
            style={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0" }}
            className="rounded-2xl shadow-2xl p-7 w-full max-w-sm text-center border"
          >
            <div className="flex justify-center mb-4">
              <div className="bg-rose-50 border border-rose-100 p-3 rounded-2xl">
                <XCircle className="text-rose-600 w-7 h-7" />
              </div>
            </div>

            <h2
              style={{ color: "#19256c" }}
              className="text-lg font-bold tracking-tight mb-1"
            >
              Erreur de connexion
            </h2>

            <p style={{ color: "#64748b" }} className="text-sm mb-6">
              {typeof error === "string"
                ? error
                : "Identifiants incorrects ou erreur serveur."}
            </p>

            <button
              type="button"
              onClick={() => setShowAlert(false)}
              style={{ backgroundColor: "#19256c", color: "#ffffff" }}
              className="w-full py-2.5 hover:opacity-95 font-semibold text-sm rounded-xl shadow-sm transition-all cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}

      {/* Conteneur principal */}
      <div
        style={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0" }}
        className="flex w-full max-w-4xl rounded-3xl overflow-hidden shadow-xl border"
      >
        {/* Colonne formulaire */}
        <div className="flex w-full md:w-1/2 items-center justify-center p-8 sm:p-11">
          <div className="w-full max-w-md">
            <div className="flex flex-col items-center mb-8 text-center">
              <img
                src="/logo.png"
                alt="SchedConnect"
                className="w-20 h-20 mb-3 object-contain"
              />
              <span
                style={{ color: "#19256c" }}
                className="font-extrabold text-3xl tracking-tight"
              >
                Sched<span style={{ color: "#dea400" }}>Connect</span>
              </span>
              <p style={{ color: "#64748b" }} className="text-sm mt-1.5">
                Connectez-vous pour accéder à votre espace
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  style={{ color: "#19256c" }}
                  className="block mb-1.5 text-xs font-bold uppercase tracking-wider"
                >
                  Email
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
                    value={user.email}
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

              <div>
                <label
                  style={{ color: "#19256c" }}
                  className="block mb-1.5 text-xs font-bold uppercase tracking-wider"
                >
                  Mot de passe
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
                    name="mdp"
                    value={user.mdp}
                    onChange={handleChange}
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

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                <Link
                  to="/forgotPassword"
                  style={{ color: "#19256c" }}
                  className="font-semibold hover:underline"
                >
                  Mot de passe oublié ?
                </Link>

                <span style={{ color: "#64748b" }}>
                  Premier accès ?{" "}
                  <Link
                    to="/forgotPassword?type=first-login"
                    style={{ color: "#dea400" }}
                    className="font-bold hover:underline"
                  >
                    Activer mon compte
                  </Link>
                </span>
              </div>

              <button
                disabled={loading}
                type="submit"
                style={{ backgroundColor: "#19256c", color: "#ffffff" }}
                className="w-full mt-3 font-semibold hover:opacity-95 rounded-xl text-sm py-3 text-center shadow-md shadow-[#19256c]/20 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Connexion...</span>
                  </div>
                ) : (
                  <span>Se connecter</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Panneau illustratif droit */}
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
              Espace établissement
            </span>
            <h3 style={{ color: "#ffffff" }} className="font-bold text-lg">
              Gérez vos plannings avec aisance
            </h3>
            <p className="text-indigo-100/80 text-xs mt-2 max-w-xs leading-relaxed">
              Optimisez l&apos;organisation de vos cours, salles et enseignants
              en toute simplicité.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;