import InternationalPuppies from "@/components/InternationalPuppies";
import { internationalMetadata } from "@/lib/international-metadata";

export const metadata = internationalMetadata("puppies", "en");

export default function Page() {
  return <InternationalPuppies language="en" />;
}
