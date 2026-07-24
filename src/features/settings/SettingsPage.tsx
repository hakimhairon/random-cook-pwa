import { useEffect, useState } from 'react';
import { useCtx, useAsyncData } from '@app/hooks';
import { useUiStore } from '@app/store';
import { usePwaStore } from '@features/pwa/pwa.store';
import type { AppSettings } from '@config/settings';
import { copy } from '@config/copy';
import {
  buildExportBundle,
  serializeExport,
  validateImport,
  applyImport,
  deleteAllLocalData,
  resetProgression,
  type ImportPreview,
} from '@app/use-cases/backup';
import { estimateStorage } from '@services/device';
import { Button, Card } from '@components/ui';
import { ConfirmDialog } from '@components/Dialog';

export default function SettingsPage() {
  const ctx = useCtx();
  const bump = useUiStore((s) => s.bumpData);
  const pushToast = useUiStore((s) => s.pushToast);
  const promptInstall = usePwaStore((s) => s.promptInstall);
  const canInstall = usePwaStore((s) => s.canInstall());

  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [includeImages, setIncludeImages] = useState(false);
  const [usage, setUsage] = useState<string>('');

  useEffect(() => {
    document.title = 'Settings — Random Cook';
    void estimateStorage().then((e) => {
      if (e.supported && e.percentUsed !== undefined) {
        setUsage(`${Math.round(e.percentUsed)}% of available storage used`);
      }
    });
  }, []);

  const { data: settings, reload } = useAsyncData(() => ctx.repos.settings.get(), []);

  async function update(patch: Partial<AppSettings>) {
    if (!settings) return;
    await ctx.repos.settings.put({ ...settings, ...patch, updatedAt: ctx.clock.nowIso() });
    bump();
    reload();
  }

  async function doExport() {
    const bundle = await buildExportBundle(ctx, { includeImages });
    const blob = new Blob([serializeExport(bundle)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `random-cook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup exported.');
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setPreview(null);
    try {
      const text = await file.text();
      setPreview(validateImport(text));
    } catch (err) {
      setImportError(err instanceof Error ? err.message : copy.errors.invalidImport);
    }
    e.target.value = '';
  }

  async function doImport(mode: 'merge' | 'replace') {
    if (!preview) return;
    await applyImport(ctx, preview.bundle, mode);
    setPreview(null);
    bump();
    pushToast(`Import complete (${mode}).`);
  }

  if (!settings) return <p className="muted">Loading…</p>;

  return (
    <div className="stack">
      <h1 tabIndex={-1}>Settings</h1>

      <Card className="stack">
        <h2>Appearance &amp; motion</h2>
        <div className="field">
          <label htmlFor="theme">Theme</label>
          <select id="theme" value={settings.theme} onChange={(e) => update({ theme: e.target.value as AppSettings['theme'] })}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="motion">Motion</label>
          <select id="motion" value={settings.motion} onChange={(e) => update({ motion: e.target.value as AppSettings['motion'] })}>
            <option value="system">Match system</option>
            <option value="full">Full motion</option>
            <option value="reduced">Reduced motion</option>
          </select>
        </div>
      </Card>

      <Card className="stack">
        <h2>Sound &amp; haptics</h2>
        <Toggle label="Sound effects" checked={settings.soundEnabled} onChange={(v) => update({ soundEnabled: v })} />
        <Toggle label="Haptics" checked={settings.hapticsEnabled} onChange={(v) => update({ hapticsEnabled: v })} />
        <Toggle label="Celebrations" checked={settings.celebrationEnabled} onChange={(v) => update({ celebrationEnabled: v })} />
        <Toggle label="Show streak" checked={settings.streakVisible} onChange={(v) => update({ streakVisible: v })} />
      </Card>

      {canInstall && (
        <Card className="stack">
          <h2>Install</h2>
          <Button variant="primary" onClick={() => void promptInstall()}>
            Install app
          </Button>
          <p className="muted" style={{ fontSize: '0.85rem' }}>
            On iOS/iPadOS, use the browser Share menu and choose “Add to Home Screen”.
          </p>
        </Card>
      )}

      <Card className="stack">
        <h2>Backup &amp; restore</h2>
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={includeImages} onChange={(e) => setIncludeImages(e.target.checked)} style={{ width: 'auto', minHeight: 'auto' }} />
          Include photos (larger file)
        </label>
        <Button variant="primary" onClick={doExport}>
          Export backup
        </Button>
        <div className="field">
          <label htmlFor="import-file">Import a backup</label>
          <input id="import-file" type="file" accept="application/json,.json" onChange={onFile} />
        </div>
        {importError && <p className="field-error" role="alert">{importError}</p>}
        {preview && (
          <div className="card card-raised stack">
            <h3>Import preview</h3>
            <p className="muted">Schema version {preview.schemaVersion} · ~{Math.round(preview.approxSizeBytes / 1024)} KB</p>
            <ul>
              {Object.entries(preview.counts).map(([k, v]) => (
                <li key={k}>{k}: {v}</li>
              ))}
            </ul>
            {preview.referentialWarnings.map((w) => (
              <p key={w} className="muted">⚠ {w}</p>
            ))}
            <div className="row">
              <Button variant="primary" onClick={() => doImport('merge')}>
                Merge
              </Button>
              <Button variant="danger" onClick={() => doImport('replace')}>
                Replace all
              </Button>
              <Button variant="ghost" onClick={() => setPreview(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card className="stack">
        <h2>About &amp; randomness</h2>
        <p className="muted">
          Draws start from your active dishes, apply your filters, avoid the last dish and recently
          cooked meals, then make one weighted random pick. Favorites and never-cooked dishes get a
          gentle boost. Rerolls are always free.
        </p>
        <p className="muted" style={{ fontSize: '0.85rem' }}>{copy.foodSafety}</p>
        {usage && <p className="muted" style={{ fontSize: '0.85rem' }}>{usage}</p>}
      </Card>

      <Card className="stack" style={{ borderColor: 'var(--color-danger)' }}>
        <h2>Data &amp; privacy</h2>
        <Button variant="ghost" onClick={() => setConfirmReset(true)}>
          Reset progression
        </Button>
        <Button variant="danger" onClick={() => setConfirmDelete(true)}>
          Delete all local data
        </Button>
      </Card>

      {confirmReset && (
        <ConfirmDialog
          title="Reset progression?"
          message="This writes a new XP baseline (level and streak reset). Your dishes and history stay. Earned history is preserved in the ledger."
          confirmLabel="Reset progression"
          onCancel={() => setConfirmReset(false)}
          onConfirm={async () => {
            await resetProgression(ctx);
            bump();
            setConfirmReset(false);
            pushToast('Progression reset.');
          }}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete all local data?"
          message='This permanently removes every dish, history entry, and progress record on this device. Export a backup first if you want to keep it. Type DELETE to confirm.'
          confirmLabel="Delete everything"
          danger
          onCancel={() => {
            setConfirmDelete(false);
            setDeleteConfirmText('');
          }}
          onConfirm={async () => {
            if (deleteConfirmText !== 'DELETE') return;
            await deleteAllLocalData(ctx);
            bump();
            setConfirmDelete(false);
            setDeleteConfirmText('');
            window.location.href = '/onboarding';
          }}
        >
          <input
            type="text"
            aria-label="Type DELETE to confirm"
            placeholder="DELETE"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
          />
        </ConfirmDialog>
      )}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="row" style={{ gap: 8 }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 'auto', minHeight: 'auto' }} />
      {label}
    </label>
  );
}
