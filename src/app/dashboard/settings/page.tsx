"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Lock, CheckCircle } from "lucide-react";

/**
 * Dashboard settings — trimmed in P6.
 *
 * The old General / Homepage / Integrations / Stats / Tech Stack / About /
 * Chatbot tabs edited `site_settings` keys that are deleted by migration
 * `0004_redesign_content.sql`: all public copy is now compiled into typed
 * modules under `src/lib/` and edited with a deploy, not at runtime.
 * Only Password & Security (backed by /api/auth/password) remains.
 */

export default function SettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordErr, setPasswordErr] = useState("");

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordErr("");
    if (newPassword.length < 12) {
      setPasswordErr("New password must be at least 12 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErr("Passwords do not match.");
      return;
    }
    setPasswordLoading(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setPasswordMsg("Password updated successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordErr(data.error || "Failed to update password.");
      }
    } catch {
      setPasswordErr("Something went wrong.");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Settings</h1>
          <p className="text-sm text-slate-400">
            Admin password. Public site copy lives in the codebase (see AGENTS.md).
          </p>
        </div>

        <div className="p-6 rounded-xl border border-slate-800/50 bg-slate-950/40 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Lock className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Change Password</h2>
              <p className="text-xs text-slate-400">Update your admin login password.</p>
            </div>
          </div>

          {passwordMsg && (
            <div className="px-4 py-3 rounded-lg bg-green-500/10 border border-green-500/20 text-sm text-green-400 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {passwordMsg}
            </div>
          )}

          {passwordErr && (
            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {passwordErr}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="dashboard-settings-current-password-22" className="block text-sm font-medium text-slate-300 mb-2">Current Password</label>
              <input
                id="dashboard-settings-current-password-22"
                name="dashboard-settings-current-password-22"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label htmlFor="dashboard-settings-new-password-23" className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
              <input
                id="dashboard-settings-new-password-23"
                name="dashboard-settings-new-password-23"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                placeholder="Min 12 characters"
              />
            </div>
            <div>
              <label htmlFor="dashboard-settings-confirm-new-password-24" className="block text-sm font-medium text-slate-300 mb-2">Confirm New Password</label>
              <input
                id="dashboard-settings-confirm-new-password-24"
                name="dashboard-settings-confirm-new-password-24"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                placeholder="Repeat new password"
              />
            </div>
            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all disabled:opacity-50"
            >
              {passwordLoading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
