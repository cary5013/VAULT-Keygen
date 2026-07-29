import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { ToastHost } from "@/components/layout/ToastHost";
import { useAppStore } from "@/store/useAppStore";
import { useHistoryStore } from "@/store/useHistoryStore";
import { useVaultStore } from "@/store/useVaultStore";
import { getAccent } from "@/lib/accent";

import { Dashboard } from "@/pages/Dashboard";
import { PasswordGenerator } from "@/pages/PasswordGenerator";
import { PassphraseGenerator } from "@/pages/PassphraseGenerator";
import { UsernameGenerator } from "@/pages/UsernameGenerator";
import { ApiKeyGenerator } from "@/pages/ApiKeyGenerator";
import { RandomGenerator } from "@/pages/RandomGenerator";
import { Encoding } from "@/pages/Encoding";
import { HashGenerator } from "@/pages/HashGenerator";
import { QrCodePage } from "@/pages/QrCodePage";
import { FileHashChecker } from "@/pages/FileHashChecker";
import { PasswordStrength } from "@/pages/PasswordStrength";
import { LeakChecker } from "@/pages/LeakChecker";
import { ClipboardManager } from "@/pages/ClipboardManager";
import { SecureNotes } from "@/pages/SecureNotes";
import { VaultPage } from "@/pages/VaultPage";
import { PolicyBuilder } from "@/pages/PolicyBuilder";
import { UpdatesPage } from "@/pages/UpdatesPage";
import { SettingsPage } from "@/pages/SettingsPage";

const PAGES: Record<string, React.ReactNode> = {
  dashboard: <Dashboard />,
  password: <PasswordGenerator />,
  passphrase: <PassphraseGenerator />,
  username: <UsernameGenerator />,
  apikeys: <ApiKeyGenerator />,
  random: <RandomGenerator />,
  encoding: <Encoding />,
  hash: <HashGenerator />,
  qrcode: <QrCodePage />,
  filehash: <FileHashChecker />,
  strength: <PasswordStrength />,
  leakcheck: <LeakChecker />,
  clipboard: <ClipboardManager />,
  notes: <SecureNotes />,
  vault: <VaultPage />,
  policy: <PolicyBuilder />,
  updates: <UpdatesPage />,
  settings: <SettingsPage />
};

export default function App() {
  const { route, accentId, hydrate } = useAppStore();
  const hydrateHistory = useHistoryStore((s) => s.hydrate);
  const hydrateVault = useVaultStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
    void hydrateHistory();
    void hydrateVault();
  }, [hydrate, hydrateHistory, hydrateVault]);

  useEffect(() => {
    const accent = getAccent(accentId);
    const root = document.documentElement;
    root.style.setProperty("--accent", accent.hex);
    root.style.setProperty("--accent-ink", accent.ink);
  }, [accentId]);

  return (
    <div className="h-screen w-screen flex bg-vault-void text-vault-text">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar route={route} />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="p-8 max-w-[1180px] mx-auto"
            >
              {PAGES[route]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette />
      <ToastHost />
    </div>
  );
}
