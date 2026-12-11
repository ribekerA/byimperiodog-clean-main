import InternationalHome from "@/components/InternationalHome";
import { internationalMetadata } from "@/lib/international-metadata";

export const metadata = internationalMetadata("home", "es");

export default function Page() {
  return <InternationalHome language="es" />;
}
