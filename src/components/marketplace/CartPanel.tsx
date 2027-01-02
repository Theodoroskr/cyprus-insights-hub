import { ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cartTotal, type CartItem } from "@/lib/marketplaceCart";
import { euro } from "@/lib/marketplace";

export function CartPanel({ open, onOpenChange, items, onRemove, onCheckout, onRegister, onSignIn, signedIn }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartItem[];
  onRemove: (id: string) => void;
  onCheckout: () => void;
  onRegister: () => void;
  onSignIn: () => void;
  signedIn: boolean;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] border-l-[3px] border-double border-[hsl(var(--ink))]">
        <SheetHeader>
          <SheetTitle className="font-serif text-3xl flex items-center gap-2"><ShoppingCart className="h-6 w-6" /> Your cart</SheetTitle>
          <SheetDescription>Article packages and banner months can be paid for together.</SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-4" data-testid="marketplace-cart">
          {items.length === 0 ? (
            <div className="border border-dashed border-[hsl(var(--ink)/0.5)] p-8 text-center">
              <p className="font-serif text-xl">Your cart is empty.</p>
              <p className="text-sm mt-2">Add an article package or choose a banner month.</p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-dotted divide-[hsl(var(--ink)/0.35)] border-y border-[hsl(var(--ink)/0.35)]">
                {items.map((item) => (
                  <li key={item.id} className="py-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-widest">{item.request.kind === "credits" ? "Sponsored articles" : item.request.kind === "jobs" ? "Job listing" : "Banner campaign"}</div>
                      <div className="font-serif font-bold">{item.request.title}</div>
                      <div className="text-sm mt-1">{euro(item.amountCents)}</div>
                    </div>
                    <Button variant="ghost" size="icon" aria-label={`Remove ${item.request.title}`} onClick={() => onRemove(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between items-end border-b-[3px] border-double border-[hsl(var(--ink))] pb-3">
                <span className="uppercase text-xs tracking-widest">Subtotal</span>
                <strong className="font-serif text-3xl">{euro(cartTotal(items))}</strong>
              </div>
              <p className="text-xs">VAT for your country is calculated and shown before you pay.</p>
              {signedIn ? (
                <Button className="w-full h-12" onClick={onCheckout}>Pay for {items.length} item{items.length === 1 ? "" : "s"}</Button>
              ) : (
                <div className="space-y-2 border border-[hsl(var(--ink)/0.35)] p-4">
                  <p className="text-sm font-semibold">Create your buyer account to check out.</p>
                  <p className="text-xs">Your cart stays here. Registration includes your company, contact person and country; a VAT number is optional.</p>
                  <Button className="w-full" onClick={onRegister}>Create free account</Button>
                  <Button variant="outline" className="w-full" onClick={onSignIn}>I already have an account</Button>
                </div>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
