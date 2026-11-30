import { useEffect, useState } from "react";
import { Loader } from "./spin/Spinner";
import {
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiSearch,
  FiUsers,
  FiMail,
  FiCalendar,
  FiX,
} from "react-icons/fi";
import api from "../hooks/api";
import UserForm from "./forms/user-form";
import Swal from "sweetalert2";

const emptyUserForm = {
  id: "",
  username: "",
  nom: "",
  prenom: "",
  email: "",
  role: "",
};

const Users = () => {
  const [loading, setLoading] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [searchField, setSearchField] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [userdata, setUserdata] = useState(emptyUserForm);
  const [isEdit, setIsEdit] = useState(false);
  const [enseignants, setEnseignants] = useState([]);

  const loadTeacher = () => {
    api
      .get("user/teacher")
      .then((rep) => {
        setEnseignants(rep.data);
      })
      .catch(() => {
        setEnseignants([]);
      });
  };

  const fetchUsers = () => {
    setLoading(true);
    api
      .get("user/all")
      .then((rep) => {
        setUsersList(rep.data);
      })
      .catch(() => {
        setUsersList([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers();
    loadTeacher();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserdata((prev) => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setIsEdit(false);
    setUserdata(emptyUserForm);
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    api
      .post("user/create", userdata)
      .then(() => {
        setShowModal(false);
        setUserdata(emptyUserForm);
        Swal.fire({
          title: "Succès",
          text: "Utilisateur créé avec succès.",
          icon: "success",
          confirmButtonText: "OK",
        });
        fetchUsers();
        loadTeacher();
      })
      .catch((err) => {
        console.error("Erreur lors de la création de l'utilisateur:", err);
        Swal.fire({
          title: "Erreur",
          text: "Une erreur est survenue lors de la création de l'utilisateur.",
          icon: "error",
          confirmButtonText: "OK",
        });
      });
  };

  // Filtrage dynamique des utilisateurs selon la recherche
  const filteredUsers = usersList.filter((u) => {
    const term = searchField.toLowerCase();
    const fullName = `${u.nom || ""} ${u.prenom || ""}`.toLowerCase();
    const email = (u.email || "").toLowerCase();
    const role = (u.role || "").toLowerCase();
    const username = (u.username || "").toLowerCase();
    return (
      fullName.includes(term) ||
      email.includes(term) ||
      role.includes(term) ||
      username.includes(term)
    );
  });

  const getRoleBadgeStyle = (role) => {
    const normalized = (role || "").toLowerCase();
    if (normalized.includes("admin")) {
      return "bg-indigo-50 text-ift-primary border border-indigo-200/70";
    }
    if (normalized.includes("secr")) {
      return "bg-sky-50 text-sky-700 border border-sky-200/70";
    }
    return "bg-slate-100 text-slate-600 border border-slate-200/70";
  };

  return (
    <div className="users-container min-h-screen p-5 sm:p-6 md:p-8 bg-slate-50/70 font-sans">
      {/* En-tête avec titre, barre de recherche et bouton d'ajout */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-ift-white p-6 rounded-2xl shadow-xs border-b-2 border-ift-primary mb-6">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-ift-primary text-ift-white flex items-center justify-center shrink-0 shadow-xs">
            <FiUsers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Gestion des utilisateurs
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-ift-primary border border-indigo-100">
                {loading
                  ? "…"
                  : `${filteredUsers.length} ${
                      filteredUsers.length > 1 ? "utilisateurs" : "utilisateur"
                    }`}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Gérez les comptes, les rôles et les accès des utilisateurs du
              système.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Barre de recherche */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none text-slate-400">
              <FiSearch className="w-4 h-4" />
            </div>
            <input
              type="search"
              value={searchField}
              onChange={(e) => setSearchField(e.target.value)}
              className="w-full border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white ps-10 pe-9 py-2.5 text-sm text-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-ift-primary transition-all placeholder-slate-400"
              placeholder="Nom, email, rôle..."
            />
            {searchField && (
              <button
                type="button"
                onClick={() => setSearchField("")}
                className="absolute inset-y-0 end-0 flex items-center pe-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Effacer la recherche"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Bouton Nouvel utilisateur */}
          <button
            type="button"
            onClick={openAddModal}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-ift-primary hover:opacity-95 px-4 py-2.5 text-sm font-semibold text-ift-white shadow-sm transition-all active:scale-[0.98] cursor-pointer shrink-0"
          >
            <FiPlus className="w-4 h-4" />
            <span>Nouvel utilisateur</span>
          </button>
        </div>
      </div>

      {showModal && (
        <UserForm
          data={userdata}
          setShowModal={setShowModal}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          enseignants={enseignants}
          isEdit={isEdit}
        />
      )}

      {/* Tableau des utilisateurs */}
      <div className="bg-ift-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <div className="max-h-[700px] overflow-y-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-slate-50/90 text-slate-500 font-bold text-[11px] uppercase tracking-wider sticky top-0 z-10 border-b border-slate-200/70">
                <tr>
                  <th className="px-6 py-3.5">Utilisateur</th>
                  <th className="px-6 py-3.5">Création</th>
                  <th className="px-6 py-3.5">Statut</th>
                  <th className="px-6 py-3.5">Email</th>
                  <th className="px-6 py-3.5 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <Loader size="lg" color="blue" />
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((u, index) => {
                    const isActive = u.status === "Actif";
                    return (
                      <tr
                        key={u.id || index}
                        className="hover:bg-indigo-50/25 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <img
                              className="h-11 w-11 rounded-xl object-cover border border-slate-200 bg-indigo-50 shrink-0"
                              src={
                                u.photo ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  `${u.prenom || ""} ${u.nom || ""}`.trim() ||
                                    "U",
                                )}&background=6366f1&color=fff`
                              }
                              alt={`${u.prenom || ""} ${u.nom || ""}`.trim()}
                            />
                            <div>
                              <div className="font-bold text-slate-900 leading-snug">
                                <span className="uppercase">{u.nom || ""}</span>{" "}
                                <span className="font-medium capitalize text-slate-700">
                                  {u.prenom || ""}
                                </span>
                              </div>
                              <div className="mt-1 flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md ${getRoleBadgeStyle(
                                    u.role,
                                  )}`}
                                >
                                  {u.role || "Enseignant"}
                                </span>
                                {u.username && (
                                  <span className="text-xs text-slate-400">
                                    @{u.username}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-500 font-medium text-xs">
                          <span className="inline-flex items-center gap-1.5">
                            <FiCalendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{u.creation || "N/A"}</span>
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                                : "bg-amber-50 text-amber-700 border border-amber-200/80"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            {u.status || "En attente"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-xs font-medium">
                          {u.email ? (
                            <a
                              href={`mailto:${u.email}`}
                              className="inline-flex items-center gap-1.5 text-ift-primary hover:underline"
                            >
                              <FiMail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{u.email}</span>
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-slate-400 italic">
                              <FiMail className="w-3.5 h-3.5 shrink-0" />
                              <span>Non renseigné</span>
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-end">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              title="Modifier"
                              className="p-2 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-ift-primary transition-colors cursor-pointer"
                            >
                              <FiEdit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              title="Supprimer"
                              className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-16 px-4">
                      <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                        <FiSearch className="w-8 h-8 text-slate-300" />
                        <p className="text-sm font-medium text-slate-500 italic">
                          Aucun utilisateur trouvé.
                        </p>
                        {searchField && (
                          <button
                            type="button"
                            onClick={() => setSearchField("")}
                            className="mt-1 text-xs font-semibold text-ift-primary hover:underline cursor-pointer"
                          >
                            Réinitialiser la recherche
                          </button>
                        )}
                      </div>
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

export default Users;
