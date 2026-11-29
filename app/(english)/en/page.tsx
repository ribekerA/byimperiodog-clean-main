import InternationalHome from "@/components/InternationalHome";
import { internationalMetadata } from "@/lib/international-metadata";

export const metadata = internationalMetadata("home", "en");

export default function Page() {
  return <InternationalHome language="en" />;
}
