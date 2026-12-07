import { getContactSettings } from "@/lib/public-settings";
import ContactClient from "./ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getContactSettings();
  return <ContactClient settings={settings} />;
}