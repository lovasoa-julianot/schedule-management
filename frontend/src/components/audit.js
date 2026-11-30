import { useEffect, useState } from "react";
import { Loader } from "./spin/Spinner";
import { FiSearch, FiActivity } from "react-icons/fi";
import api from "../hooks/api";
import Swal from "sweetalert2";

const Audit = () => {
  const [loading, setLoading] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [searchField, setSearchField] = useState("");

  const fetchAuditLogs = () => {
    setLoading(true);
    api
      .get("/audit")
      .then((rep) => {
        console.log("Logs d'audit récupérés:", rep.data);
        setAuditLogs(rep.data || []);
      })
      .catch((err) => {
        console.error("Erreur lors du chargement des logs d'audit:", err);
        setAuditLogs([]);
        Swal.fire({
          title: "Erreur",
          text: "Impossible de charger les logs d'audit.",
          icon: "error",
          confirmButtonText: "OK",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = auditLogs.filter((log) => {
    const term = searchField.toLowerCase();
    const userName = (log.userName || "").toLowerCase();
    const action = (log.action || "").toLowerCase();
    const entityType = (log.entityType || "").toLowerCase();
    return (
      userName.includes(term) ||
      action.includes(term) ||
      entityType.includes(term)
    );
  });

  const actionBadge = (action) => {
    const lower = (action || "").toLowerCase();
    if (lower.includes("create") || lower.includes("ajout"))
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (lower.includes("update") || lower.includes("modif"))
      return "bg-blue-100 text-blue-700 border-blue-200";
    if (lower.includes("delete") || lower.includes("suppr"))
      return "bg-rose-100 text-rose-700 border-rose-200";
    if (lower.includes("login"))
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    if (lower.includes("logout"))
      return "bg-slate-100 text-slate-700 border-slate-200";
    return "bg-amber-100 text-amber-700 border-amber-200";
  };

  const roleBadge = (role) => {
    const lower = (role || "").toLowerCase();
    if (lower === "admin") return "bg-blue-100 text-blue-700 border-blue-200";
    if (
      lower === "secretaire" ||
      lower === "secretary" ||
      lower === "responsable_planning"
    )
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    if (lower === "enseignant")
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Journal d'audit
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Consultez l'historique des actions effectuées dans le système
            (réservé aux administrateurs).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none text-slate-400">
              <FiSearch className="w-4 h-4" />
            </div>
            <input
              type="search"
              value={searchField}
              onChange={(e) => setSearchField(e.target.value)}
              className="w-full border border-slate-200 bg-slate-50/50 ps-10 pe-4 py-2.5 text-sm text-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400"
              placeholder="Rechercher par utilisateur, action ou entité..."
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <div className="max-h-[700px] overflow-y-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-400 font-semibold text-xs uppercase tracking-wider sticky top-0 z-10 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Utilisateur</th>
                  <th className="px-6 py-4">Rôle</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Entité</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-center">Détails</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-20 text-center">
                      <Loader size="lg" color="blue" />
                    </td>
                  </tr>
                ) : filteredLogs.length > 0 ? (
                  filteredLogs.map((log, index) => (
                    <tr
                      key={log.Id || index}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="h-11 w-11 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-semibold text-xs">
                            {(log.userName || "U").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">
                              {log.userName || "Inconnu"}
                            </div>
                            <div className="text-xs font-medium text-slate-500 mt-0.5">
                              {log.userId || "N/A"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-4 font-semibold rounded-full border ${roleBadge(log.userRole)}`}
                        >
                          {log.userRole || "N/A"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-4 font-semibold rounded-full border ${actionBadge(log.action)}`}
                        >
                          {log.action || "N/A"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-slate-600 font-medium">
                        {log.entityType || "N/A"}
                        {log.entityId && (
                          <span className="text-slate-400 text-xs ml-1">
                            #{log.entityId}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-slate-500 font-medium text-xs">
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString("fr-FR")
                          : "N/A"}
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {(log.oldValues || log.newValues) && (
                            <button
                              title="Voir les détails"
                              className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                              onClick={() => {
                                Swal.fire({
                                  title: "Détails de l'action",
                                  html: `
                                    <div class="text-left space-y-2 text-sm">
                                      <p><strong>Ancienne valeur:</strong> <span class="text-slate-500">${log.oldValues || "—"}</span></p>
                                      <p><strong>Nouvelle valeur:</strong> <span class="text-slate-500">${log.newValues || "—"}</span></p>
                                    </div>
                                  `,
                                  confirmButtonText: "Fermer",
                                });
                              }}
                            >
                              <FiActivity className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-16 text-slate-400 italic"
                    >
                      Aucun journal d'audit trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Audit;
