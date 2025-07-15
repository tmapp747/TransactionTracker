import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, X } from "lucide-react";
import { showInstallPrompt, isStandalone, isIOS } from "@/utils/pwa";

export function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Don't show if already installed
    if (isStandalone()) {
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Show manual install hint for iOS
    if (isIOS() && !isStandalone()) {
      setTimeout(() => setShowPrompt(true), 3000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      const result = await showInstallPrompt();
      if (result) {
        setShowPrompt(false);
      }
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Don't show again for this session
    sessionStorage.setItem('installPromptDismissed', 'true');
  };

  // Don't show if dismissed this session
  if (sessionStorage.getItem('installPromptDismissed')) {
    return null;
  }

  if (!showPrompt) {
    return null;
  }

  return (
    <Card className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 glass-card border-primary/30">
      <CardContent className="p-4 bg-transparent">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-1 neon-text">Install 747Live TMPay</h3>
            <p className="text-sm text-white/80 mb-3">
              {isIOS() 
                ? "Add to Home Screen for the best experience. Tap Share → Add to Home Screen"
                : "Install our app for faster access and offline functionality."
              }
            </p>
            <div className="flex gap-2">
              {!isIOS() && (
                <Button 
                  size="sm" 
                  onClick={handleInstall}
                  className="bg-primary hover:bg-primary/90 neon-blue"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Install
                </Button>
              )}
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={handleDismiss}
                className="text-white/60 hover:text-white"
              >
                Not now
              </Button>
            </div>
          </div>
          <Button 
            size="icon" 
            variant="ghost" 
            onClick={handleDismiss}
            className="h-6 w-6 text-white/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}