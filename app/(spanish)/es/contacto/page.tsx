import ContactPage from "@/components/ContactPage";
import { internationalMetadata } from "@/lib/international-metadata";

export const metadata = internationalMetadata("contact", "es");

export default function Page() {
  return <ContactPage language="es" />;
}
