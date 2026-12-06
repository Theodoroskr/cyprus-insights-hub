import { Helmet } from "react-helmet-async";

/** Tells search engines not to index a "not found / not available" screen, so it isn't reported as a soft 404. */
export function NoIndex() {
  return <Helmet><meta name="robots" content="noindex, follow" /></Helmet>;
}
