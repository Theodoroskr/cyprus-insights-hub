import { Navigate, useSearchParams } from "react-router-dom";
import { certificatePath } from "@/lib/certificate";

/** Landing for shared links: forwards to the certificate, keeping the tracking tags. */
export default function CertificateSharePage() {
  const [params] = useSearchParams();
  const code = (params.get("code") ?? "").trim();
  if (!/^BHA-[A-Za-z0-9]{8}$/.test(code)) return <Navigate to="/financial-literacy/academy" replace />;
  params.delete("code");
  const rest = params.toString();
  return <Navigate to={`${certificatePath(code.toUpperCase())}${rest ? `?${rest}` : ""}`} replace />;
}
