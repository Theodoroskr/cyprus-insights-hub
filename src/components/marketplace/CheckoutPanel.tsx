import { useMemo } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { CartItem } from "@/lib/marketplaceCart";

export type { CheckoutRequest } from "@/lib/marketplaceCart";

/** One card checkout for the whole cart; every price and hold is server-side. */
export function CheckoutDialog({ items, onClose }: { items: CartItem[] | null; onClose: () => void }) {
  const options = useMemo(() => {
    if (!items?.length) return null;
    return {
      fetchClientSecret: async () => {
        const requests = items.map(({ request }) => {
          const { title: _title, ...body } = request;
          return body;
        });
        const { data, error } = await supabase.functions.invoke("marketplace-checkout", {
          body: {
            items: requests,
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
  }, [items]);

  return (
    <Dialog open={!!items?.length} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">Marketplace checkout{items?.length ? ` · ${items.length} item${items.length === 1 ? "" : "s"}` : ""}</DialogTitle>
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
