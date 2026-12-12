import { useMemo } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export type CheckoutRequest =
  | { kind: "credits"; priceId: string; title: string }
  | { kind: "banner"; placementId: string; editions: string[]; slots: Record<string, string>; month: string; title: string };

/** Card checkout inside the page; inventory and price are decided by the server. */
export function CheckoutDialog({ request, onClose }: { request: CheckoutRequest | null; onClose: () => void }) {
  const options = useMemo(() => {
    if (!request) return null;
    return {
      fetchClientSecret: async () => {
        const { title: _t, ...body } = request;
        const { data, error } = await supabase.functions.invoke("marketplace-checkout", {
          body: {
            ...body,
            environment: getStripeEnvironment(),
            returnUrl: `${window.location.origin}/marketplace?tab=dashboard&checkout=done&session_id={CHECKOUT_SESSION_ID}`,
          },
        });
        if (error || !data?.clientSecret) {
          let msg = data?.error;
          try { msg = msg ?? (await (error as any)?.context?.json())?.error; } catch { /* ignore */ }
          throw new Error(msg || "Checkout could not start");
        }
        return data.clientSecret as string;
      },
    };
  }, [request]);

  return (
    <Dialog open={!!request} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">{request?.title}</DialogTitle>
          <DialogDescription>Prices in EUR. VAT is worked out for your country and shown before you pay.</DialogDescription>
        </DialogHeader>
        {options && (
          <div id="checkout" data-testid="marketplace-checkout">
            <EmbeddedCheckoutProvider stripe={getStripe()} options={options}>
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
