import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STAFF,
} from "./default-data";
import type {
  BookingRecord,
  ServiceItem,
  SiteSettings,
  StaffMember,
} from "./types";

const IS_STATIC_BUILD = process.env.GITHUB_PAGES === "true";

export async function getInitialPublicData(): Promise<{
  settings: SiteSettings;
  services: ServiceItem[];
  staff: StaffMember[];
}> {
  if (IS_STATIC_BUILD) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      services: DEFAULT_SERVICES,
      staff: DEFAULT_STAFF,
    };
  }
  const db = await import("./db");
  return {
    settings: db.getSiteSettings(),
    services: db.listServices({ activeOnly: true }),
    staff: db.listStaff({ activeOnly: true }),
  };
}

export async function getInitialAdminData(): Promise<{
  user: { name: string; email: string } | null;
  settings: SiteSettings;
  services: ServiceItem[];
  staff: StaffMember[];
  bookings: BookingRecord[];
}> {
  if (IS_STATIC_BUILD) {
    return {
      user: null,
      settings: DEFAULT_SITE_SETTINGS,
      services: DEFAULT_SERVICES,
      staff: DEFAULT_STAFF,
      bookings: [],
    };
  }
  const [{ getAdminSession }, db] = await Promise.all([
    import("./auth"),
    import("./db"),
  ]);
  const session = await getAdminSession();
  const settings = db.getSiteSettings();
  if (!session) {
    return {
      user: null,
      settings,
      services: [],
      staff: [],
      bookings: [],
    };
  }
  return {
    user: { name: session.name, email: session.email },
    settings,
    services: db.listServices(),
    staff: db.listStaff(),
    bookings: db.listBookings(),
  };
}
