import { describe, expect, it } from "vitest";
import { isOwnReturnUrl } from "../../supabase/functions/marketplace-checkout/returnUrl";

const ID = "03320223-b450-4de9-8558-f72414c4f45d";
const PATH = "/marketplace?tab=dashboard&checkout=done&session_id={CHECKOUT_SESSION_ID}";

describe("checkout return address", () => {
  it("accepts this site and this project's previews", () => {
    for (const h of ["bhubnetwork.com", "www.businesshub.cy", "cyprus-biz-connect.lovable.app", `id-preview--${ID}.lovable.app`, `id-preview-6--${ID}.lovable.app`, `${ID}.lovableproject.com`])
      expect(isOwnReturnUrl(`https://${h}${PATH}`), h).toBe(true);
  });
  it("refuses other projects and look-alike addresses", () => {
    for (const u of [
      "https://attacker.lovable.app/", "https://attacker.lovableproject.com/", "https://id-preview--11111111-b450-4de9-8558-f72414c4f45d.lovable.app/",
      `https://${ID}.lovable.app.evil.com/`, "https://bhubnetwork.com@evil.com/", "http://bhubnetwork.com/", "https://evil-bhubnetwork.com/", "javascript:alert(1)",
    ]) expect(isOwnReturnUrl(u), u).toBe(false);
  });
});
