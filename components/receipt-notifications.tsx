"use client";

import type { ReactNode } from "react";
import { Toast } from "@base-ui/react/toast";
import { CheckCircle2, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReceiptNotifications({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider timeout={6000}>
      {children}
      <ReceiptToastViewport />
    </Toast.Provider>
  );
}

function ReceiptToastViewport() {
  const { toasts } = Toast.useToastManager();
  return (
    <Toast.Portal>
      <Toast.Viewport className="receipt-toast-viewport" aria-label="Notificações de recebimentos">
        {toasts.map(toast => (
          <Toast.Root key={toast.id} toast={toast} className="receipt-toast" swipeDirection="up">
            <span className="receipt-toast-icon">
              {toast.type === "success" ? <CheckCircle2 aria-hidden="true" /> : <Info aria-hidden="true" />}
            </span>
            <Toast.Content>
              <Toast.Title className="text-sm font-semibold" />
              <Toast.Description className="text-sm text-muted-foreground" />
            </Toast.Content>
            <Toast.Close render={<Button variant="ghost" size="icon" />} aria-label="Fechar notificação">
              <X aria-hidden="true" />
            </Toast.Close>
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  );
}
