export type Locale = 'en' | 'ml';

export interface TranslationDictionary {
  brandTitle: string;
  brandSubtitle: string;
  nav: {
    home: string;
    about: string;
    committee: string;
    prayerTimings: string;
    announcements: string;
    events: string;
    contact: string;
    login: string;
    memberPortal: string;
    adminPortal: string;
    logout: string;
    more: string;
  };
  status: {
    checking: string;
    connected: string;
    dbOffline: string;
    unavailable: string;
  };
  home: {
    eyebrow: string;
    prayerTitle: string;
    announcementsTitle: string;
    eventsTitle: string;
    viewAll: string;
    portalCta: string;
    contactCta: string;
  };
  auth: {
    title: string;
    subtitle: string;
    emailLabel: string;
    passwordLabel: string;
    signIn: string;
    signingIn: string;
    accountNotice: string;
  };
}

export const translations: Record<Locale, TranslationDictionary> = {
  en: {
    brandTitle: 'Nammude Mahallu',
    brandSubtitle: 'നമ്മുടെ മഹല്ല്',
    nav: {
      home: 'Home',
      about: 'About Mahallu',
      committee: 'Committee',
      prayerTimings: 'Prayer Timings',
      announcements: 'Announcements',
      events: 'Events',
      contact: 'Contact',
      login: 'Sign In',
      memberPortal: 'Member Portal',
      adminPortal: 'Admin Portal',
      logout: 'Sign Out',
      more: 'Menu',
    },
    status: {
      checking: 'Checking API…',
      connected: 'API & DB Connected',
      dbOffline: 'Database Unavailable',
      unavailable: 'API Unavailable',
    },
    home: {
      eyebrow: 'MAHALLU COMMUNITY PLATFORM',
      prayerTitle: "Today's Congregational Prayer Timings",
      announcementsTitle: 'Latest Public Announcements',
      eventsTitle: 'Upcoming Community Events',
      viewAll: 'View all',
      portalCta: 'Member & Admin Sign In',
      contactCta: 'Contact Mahallu Office',
    },
    auth: {
      title: 'Mahallu Portal Sign In',
      subtitle: 'Sign in with your registered Mahallu email and password to access your family or administrative portal.',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      signIn: 'Sign In',
      signingIn: 'Signing in…',
      accountNotice:
        'Accounts are provisioned by your Mahallu Jama-ath office. Contact the office secretary if you need access or a password reset.',
    },
  },
  ml: {
    brandTitle: 'നമ്മുടെ മഹല്ല്',
    brandSubtitle: 'Nammude Mahallu',
    nav: {
      home: 'ഹോം',
      about: 'മഹല്ലിനെക്കുറിച്ച്',
      committee: 'കമ്മിറ്റി',
      prayerTimings: 'നിസ്കാര സമയം',
      announcements: 'അറിയിപ്പുകൾ',
      events: 'പരിപാടികൾ',
      contact: 'ബന്ധപ്പെടുക',
      login: 'ലോഗിൻ',
      memberPortal: 'മെമ്പർ പോർട്ടൽ',
      adminPortal: 'അഡ്മിൻ പോർട്ടൽ',
      logout: 'ലോഗൗട്ട്',
      more: 'മെനു',
    },
    status: {
      checking: 'API പരിശോധിക്കുന്നു…',
      connected: 'API & DB സജ്ജം',
      dbOffline: 'ഡാറ്റാബേസ് ലഭ്യമല്ല',
      unavailable: 'API ലഭ്യമല്ല',
    },
    home: {
      eyebrow: 'മഹല്ല് കമ്മ്യൂണിറ്റി പ്ലാറ്റ്ഫോം',
      prayerTitle: 'ഇന്നത്തെ ജമാഅത്ത് നിസ്കാര സമയങ്ങൾ',
      announcementsTitle: 'പ്രധാന പൊതു അറിയിപ്പുകൾ',
      eventsTitle: 'വരാനിരിക്കുന്ന പരിപാടികൾ',
      viewAll: 'എല്ലാം കാണുക',
      portalCta: 'പോർട്ടൽ ലോഗിൻ',
      contactCta: 'മഹല്ല് ഓഫീസുമായി ബന്ധപ്പെടുക',
    },
    auth: {
      title: 'മഹല്ല് പോർട്ടൽ ലോഗിൻ',
      subtitle: 'കുടുംബ വിവരങ്ങളും രസീതുകളും സേവന അപേക്ഷകളും കാണുന്നതിന് രജിസ്റ്റർ ചെയ്ത ഇമെയിലും പാസ്‌വേഡും നൽകുക.',
      emailLabel: 'ഇമെയിൽ വിലാസം',
      passwordLabel: 'പാസ്‌വേഡ്',
      signIn: 'ലോഗിൻ ചെയ്യുക',
      signingIn: 'പരിശോധിക്കുന്നു…',
      accountNotice:
        'അക്കൗണ്ടുകൾ മഹല്ല് ജമാഅത്ത് ഓഫീസിൽ നിന്നാണ് നൽകുന്നത്. സഹായത്തിന് ഓഫീസ് സെക്രട്ടറിയുമായി ബന്ധപ്പെടുക.',
    },
  },
};
