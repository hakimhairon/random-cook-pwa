import { usePwaStore } from './pwa.store';
import { useUiStore } from '@app/store';
import { Button } from '@components/ui';

export function InstallPrompt() {
  const canInstall = usePwaStore((s) => s.canInstall());
  const promptInstall = usePwaStore((s) => s.promptInstall);
  const dismissInstall = usePwaStore((s) => s.dismissInstall);
  const pushToast = useUiStore((s) => s.pushToast);

  if (!canInstall) return null;

  return (
    <div className="banner" role="region" aria-label="Install Random Cook">
      <span>Install Random Cook for quick offline access.</span>
      <div className="row">
        <Button
          variant="primary"
          onClick={async () => {
            const outcome = await promptInstall();
            if (outcome === 'accepted') pushToast('Random Cook installed.');
          }}
        >
          Install app
        </Button>
        <Button variant="ghost" onClick={dismissInstall}>
          Not now
        </Button>
      </div>
    </div>
  );
}

export function UpdateBanner() {
  const updateAvailable = usePwaStore((s) => s.updateAvailable);
  const applyUpdate = usePwaStore((s) => s.applyUpdate);

  if (!updateAvailable || !applyUpdate) return null;

  return (
    <div className="banner" role="region" aria-label="App update available">
      <span>A new version is ready.</span>
      <div className="row">
        <Button
          variant="primary"
          onClick={() => {
            void applyUpdate(true);
          }}
        >
          Update now
        </Button>
        <Button
          variant="ghost"
          onClick={() => usePwaStore.setState({ updateAvailable: false })}
        >
          Later
        </Button>
      </div>
    </div>
  );
}
