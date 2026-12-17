import { useState } from "react";
import {
  User,
  Palette,
  Lock,
  Info,
  Loader2,
  Check,
  Pencil,
  Save,
  X,
} from "lucide-react";
import {
  AdminSection,
  AdminCard,
  useToast,
  Toast,
  inputCls,
  btnPrimary,
  btnSecondary,
} from "../adminUtils";
import { useAuth } from "../../auth/AuthContext";
import { useAdminTheme } from "../AdminThemeContext";

export default function AdminSettings() {
  const { user, updateProfile, changePassword } = useAuth();
  const {
    themeId,
    setTheme,
    themes,
    compactMode,
    setCompactMode,
    showTips,
    setShowTips,
  } = useAdminTheme();
  const { toast, showToast } = useToast();

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      showToast("Name must be at least 2 characters.", "error");
      return;
    }
    if (!profileForm.email.trim()) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile(profileForm.name.trim(), profileForm.email.trim());
      setEditingProfile(false);
      showToast("Account information updated!", "success");
    } catch (err) {
      showToast(err.message || "Failed to update account info", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!security.currentPassword) {
      showToast("Please enter your current password.", "error");
      return;
    }
    if (security.newPassword !== security.confirmPassword) {
      showToast("New passwords do not match!", "error");
      return;
    }
    if (security.newPassword.length < 8) {
      showToast("Password must be at least 8 characters.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword(security.currentPassword, security.newPassword);
      setSecurity({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      showToast("Password updated successfully in database!", "success");
    } catch (err) {
      showToast(err.message || "Failed to update password", "error");
    } finally {
      setSavingPassword(false);
    }
  };

  const INFO_ROWS = [
    { label: "Name", value: user?.name },
    { label: "Email", value: user?.email },
    { label: "Role", value: user?.role },
    {
      label: "Login Time",
      value: user?.loginTime ? new Date(user.loginTime).toLocaleString() : "—",
    },
    {
      label: "Session",
      value: user?.expiresIn ? `Expires in ${user.expiresIn}` : "—",
    },
  ];

  const TOGGLES = [
    {
      name: "compactMode",
      label: "Compact Mode",
      desc: "Reduce padding for a denser layout",
    },
    {
      name: "showTips",
      label: "Show Tips",
      desc: "Display helpful tips throughout the dashboard",
    },
  ];

  return (
    <AdminSection
      title="Settings"
      desc="Admin appearance, security credentials, and session management."
    >
      <div className="flex flex-col gap-5">
        {/* Account Info */}
        <AdminCard
          title="Account Information"
          icon={User}
          action={
            !editingProfile ? (
              <div className="flex items-center h-8">
                <button
                  type="button"
                  className={`${btnSecondary} !h-8 !px-3 !py-0 !text-xs`}
                  onClick={() => {
                    setProfileForm({
                      name: user?.name || "",
                      email: user?.email || "",
                    });
                    setEditingProfile(true);
                  }}
                >
                  <Pencil size={12} />
                  <span>Edit</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 h-8">
                <button
                  type="button"
                  className={`${btnSecondary} !h-8 !px-3 !py-0 !text-xs`}
                  onClick={() => setEditingProfile(false)}
                  disabled={savingProfile}
                >
                  <X size={13} />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  form="account-info-form"
                  className={`${btnPrimary} !h-8 !px-3.5 !py-0 !text-xs`}
                  disabled={savingProfile}
                >
                  {savingProfile ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Save size={13} />
                  )}
                  <span>{savingProfile ? "Saving…" : "Save Changes"}</span>
                </button>
              </div>
            )
          }
        >
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-blue-500 text-white text-2xl font-extrabold flex items-center justify-center shrink-0">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div>
              <p className="m-0 text-base font-bold text-zinc-100">
                {user?.name}
              </p>
              <p className="m-0 text-sm text-zinc-400">{user?.role}</p>
            </div>
          </div>

          <form id="account-info-form" onSubmit={handleProfileSave}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INFO_ROWS.map(({ label, value }) => {
                const isEditable =
                  editingProfile && (label === "Name" || label === "Email");
                return (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 h-[46px] px-3.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 min-w-0"
                  >
                    <span className="text-xs font-semibold text-zinc-400 shrink-0">
                      {label}
                    </span>
                    {isEditable ? (
                      <input
                        type={label === "Email" ? "email" : "text"}
                        className="h-7 w-full max-w-[260px] rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 text-sm text-zinc-100 text-right outline-none focus:border-amber-500"
                        value={
                          label === "Name"
                            ? profileForm.name
                            : profileForm.email
                        }
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            [label === "Name" ? "name" : "email"]:
                              e.target.value,
                          }))
                        }
                        required
                        minLength={label === "Name" ? 2 : undefined}
                      />
                    ) : (
                      <span className="text-sm text-zinc-100 truncate text-right leading-7">
                        {value}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </form>
        </AdminCard>

        {/* Appearance & Accent Theme */}
        <AdminCard title="Appearance & Accent Theme" icon={Palette}>
          <div className="flex flex-col gap-5">
            <div>
              <p className="text-xs font-semibold text-zinc-300 m-0 mb-3">
                Console Accent Palette (5 Themes)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {themes.map((t) => {
                  const isSelected = t.id === themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`flex flex-col justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? "bg-zinc-800/90 border-zinc-400/60 ring-1 ring-white/30 shadow-md"
                          : "bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/80"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 w-full">
                        <span
                          className="size-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: t.accent }}
                        />
                        <span className="text-xs font-bold text-zinc-100 truncate flex-1">
                          {t.name}
                        </span>
                        {isSelected && (
                          <Check
                            size={13}
                            className="shrink-0 text-zinc-100"
                            strokeWidth={2.5}
                          />
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 m-0 w-full line-clamp-1">
                        {t.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TOGGLES.map(({ name, label, desc }) => {
                const enabled = name === "compactMode" ? compactMode : showTips;
                const handleToggle = () => {
                  const next = !enabled;
                  if (name === "compactMode") {
                    setCompactMode(next);
                  } else {
                    setShowTips(next);
                  }
                  showToast(
                    `${label} ${next ? "enabled" : "disabled"}`,
                    "success",
                  );
                };
                return (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-4 px-3.5 py-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60"
                  >
                    <div className="min-w-0">
                      <p className="m-0 text-sm font-semibold text-zinc-100">
                        {label}
                      </p>
                      <p className="m-0 text-xs text-zinc-400 mt-0.5">{desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={handleToggle}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border transition-colors ${
                        enabled
                          ? "border-transparent"
                          : "bg-zinc-800 border-zinc-700"
                      }`}
                      style={
                        enabled
                          ? { backgroundColor: "var(--admin-accent)" }
                          : undefined
                      }
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-[1px] ${
                          enabled ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </AdminCard>

        {/* Change Password */}
        <AdminCard title="Change Password" icon={Lock}>
          {showTips && (
            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-4 py-2.5 mb-4 text-xs text-emerald-300 flex items-start gap-2">
              <Info size={15} className="shrink-0 text-emerald-400 mt-0.5" />
              <span>
                Credentials are securely hashed with bcrypt (salt rounds: 10)
                and persisted in the server database.
              </span>
            </div>
          )}
          <form onSubmit={handlePasswordSave}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
              <div className="col-span-full flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Current Password
                </label>
                <input
                  type="password"
                  className={inputCls}
                  value={security.currentPassword}
                  onChange={(e) =>
                    setSecurity((p) => ({
                      ...p,
                      currentPassword: e.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  New Password
                </label>
                <input
                  type="password"
                  className={inputCls}
                  value={security.newPassword}
                  onChange={(e) =>
                    setSecurity((p) => ({ ...p, newPassword: e.target.value }))
                  }
                  required
                  minLength={8}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-300">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  className={inputCls}
                  value={security.confirmPassword}
                  onChange={(e) =>
                    setSecurity((p) => ({
                      ...p,
                      confirmPassword: e.target.value,
                    }))
                  }
                  required
                  minLength={8}
                />
              </div>
            </div>
            <div className="mt-4">
              <button
                type="submit"
                className={btnPrimary}
                disabled={savingPassword}
              >
                {savingPassword ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Updating Credentials…</span>
                  </>
                ) : (
                  <>
                    <Lock size={14} />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </AdminCard>
      </div>

      <Toast toast={toast} />
    </AdminSection>
  );
}
