import type { ContactSettings } from "@prisma/client";
import NavbarClient from "./NavbarClient";

export default async function Navbar({ settings }: { settings: Promise<ContactSettings> }) {
  return <NavbarClient settings={await settings} />;
}
