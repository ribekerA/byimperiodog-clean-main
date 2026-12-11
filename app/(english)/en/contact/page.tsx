import ContactPage from "@/components/ContactPage";
import { internationalMetadata } from "@/lib/international-metadata";

export const metadata = internationalMetadata("contact", "en");

export default function Page() {
  return <ContactPage language="en" />;
}
