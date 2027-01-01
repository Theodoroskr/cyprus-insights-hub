import { describe, expect, it } from "vitest";
import { readerArticleMarkdown } from "@/lib/readerArticleMarkdown";

describe("press release reader content", () => {
  it("keeps issuer attribution and official competition information", () => {
    const body = "**Press release issued by BrokerBazaar.** BusinessHub has not independently verified its claims.\n\nDUBAI, UAE — 1 January 2027\n\nThe competition is planned.\n\nOfficial competition information: [Trader Championship 2027](https://brokerbazaar.com/trader-championship-2027)";
    const result = readerArticleMarkdown(body, ["Press release"]);
    expect(result).toContain("**Press release issued by BrokerBazaar.**");
    expect(result).toContain("DUBAI, UAE — 1 January 2027");
    expect(result).toContain("[Trader Championship 2027](https://brokerbazaar.com/trader-championship-2027)");
  });
  it("keeps the Greek release attribution", () => {
    const body = "**Δελτίο Τύπου από: BrokerBazaar.**\n\nΕπίσημες πληροφορίες για τον διαγωνισμό: [Trader Championship 2027](https://brokerbazaar.com/trader-championship-2027)";
    expect(readerArticleMarkdown(body, ["Press release"])).toBe(body);
  });
});