// Locale plumbing and the UI string dictionary.
//
// No `astro:*` import here on purpose — astro.config.mjs needs LOCALES for
// the sitemap's i18n option and its filter/serialize regexes, and it can't
// reach the astro: virtual-module scheme (see the comment at the top of
// astro.config.mjs). Same constraint site.ts and tag-coverage.ts already
// live under, and the same payoff: one copy of each of these, not two.

export const LOCALES = ['en', 'nl'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: string): value is Locale {
	return (LOCALES as readonly string[]).includes(value);
}

// Both locales are prefixed — there is no unprefixed default. That's the
// whole reason this is an unconditional concatenation rather than a
// "does this locale get a prefix?" branch: three hand-written is:inline
// scripts build URLs by hand and can't import this, so the rule they
// duplicate has to be trivial enough to restate correctly.
export function localizedPath(path: string, lang: Locale) {
	return `/${lang}${path}`;
}

// Inverse of localizedPath, for hreflang generation and the language
// switcher: given any pathname, which locale is it and what's the
// locale-neutral path underneath. The bare root (the language picker)
// has no locale — hence `lang: undefined` rather than a default, so a
// caller can tell "this is the picker" from "this is English".
export function stripLocale(pathname: string): { lang: Locale | undefined; path: string } {
	const match = pathname.match(/^\/([^/]+)(\/.*)?$/);
	if (!match || !isLocale(match[1])) return { lang: undefined, path: pathname };
	return { lang: match[1], path: match[2] || '/' };
}

export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', nl: 'nl_NL' };
export const DATE_LOCALE: Record<Locale, string> = { en: 'en-US', nl: 'nl-NL' };
// The language switcher's own labels — always written in the language
// they switch *to*, never translated ("Nederlands", not "Dutch"), so the
// target is recognisable to someone who can't read the current page.
export const LOCALE_NAME: Record<Locale, string> = { en: 'English', nl: 'Nederlands' };

// Display labels for tags. The key stays the URL segment and the value in
// photos.yaml — only what's rendered changes. See the tag-slug decision in
// the localisation plan: with `animals` (66/77) and `featured` (13/77)
// both over isTagNoindexed's threshold, localizing the slugs themselves
// would buy two indexable pages (`motorsport`, `portrait`) in exchange
// for a slug<->key map that six call sites (one of them a
// hand-duplicated inline script) would have to agree on. The tag
// vocabulary has since grown enough that most tags fall *under* that
// threshold — the trade-off is worth re-checking the next time it does.
export const TAG_LABELS: Record<string, Record<Locale, string>> = {
	animals: { en: 'animals', nl: 'dieren' },
	portrait: { en: 'portrait', nl: 'portret' },
	motorsport: { en: 'motorsport', nl: 'motorsport' },
	// Dutch uses the English loanword; there is no native term.
	fursuit: { en: 'fursuit', nl: 'fursuit' },
	featured: { en: 'featured', nl: 'uitgelicht' },
};

export function tagLabel(tag: string, lang: Locale) {
	return TAG_LABELS[tag]?.[lang] ?? tag;
}

// `{n}` is substituted by the caller. These two in particular are also
// read out of data attributes by PhotoGallery.astro's inline script (which
// can't import this module), so the placeholder syntax has to stay dumb
// enough to .replace() in one line.
export interface UIStrings {
	skipToMain: string;
	siteNavLabel: string;
	navPhotos: string;
	navAbout: string;
	languageNavLabel: string;
	viewPhotos: string;
	moreAboutMe: string;
	opensInNewTab: string;
	/** Credit line under a tag page's heading, e.g. "by Nick Huijgen". */
	bylineBy: string;
	homeLead: string;
	/**
	 * The homepage's <title> (and, via Base.astro, its og:title). Names a
	 * role but deliberately no subjects. It used to name them ("Animal &
	 * Motorsport Photography"), on the grounds that the title is the
	 * strongest on-page signal there is; that was given up on purpose when
	 * fursuit joined as a third subject (Dec 2026). A subject list in the
	 * title goes stale every time the mix changes, and each tag page
	 * (`/tag/motorsport/`, `/tag/fursuit/`, …) already carries its own
	 * subject in its own title. Most traffic is name searches and
	 * Instagram/LinkedIn anyway. homeDescription still names the subjects,
	 * where a stale list is cheap to fix and costs far less.
	 *
	 * The two locales are deliberately NOT translations of each other. The
	 * Dutch one keeps the searchable role noun (`fotograaf`, not
	 * `fotografie`) and the area, because a Dutch speaker looking to book a
	 * photographer searches exactly that, in Dutch. "regio Amersfoort",
	 * not "Amersfoort": Nick lives just outside the city, not in it. The
	 * English one doesn't name a place, because someone searching
	 * "fotograaf Amersfoort" is searching in Dutch by definition — English
	 * traffic arrives from Instagram/LinkedIn and from English speakers in
	 * NL, for whom the local terms buy nothing and cost clarity.
	 *
	 * Revisit the description when the mix changes — see the subject-mix
	 * row in the Invariants table.
	 */
	homeTitle: string;
	homeDescription: string;
	filterNavLabel: string;
	filterAll: string;
	photoCountOne: string;
	photoCountOther: string;
	photoExpanded: string;
	photoCollapsed: string;
	viewFullPhoto: string;
	close: string;
	previousPhoto: string;
	nextPhoto: string;
	allRightsReserved: string;
	licensing: string;
	aboutTitle: string;
	projectsHeading: string;
	/**
	 * Appended to an about-page project link whose site is in a different
	 * language than the page, keyed by that site's language — e.g. the
	 * Dutch-only inflatie-berekenen.nl on /en/about/.
	 */
	inLanguage: Record<Locale, string>;
	notFoundTitle: string;
	notFoundBody: string;
	notFoundDescription: string;
	backToHomepage: string;
	licenseTitle: string;
	licenseDescription: string;
	licenseTerms: string;
	/** Link text for the mailto in the homepage/about link rows. */
	email: string;
	/** About page's contact line: {contactBefore}<address>{contactMiddle}Instagram{contactAfter}. */
	contactBefore: string;
	contactMiddle: string;
	contactAfter: string;
	/** {licenseContactBefore}<address>{licenseContactMiddle}Instagram{licenseContactAfter} */
	licenseContactBefore: string;
	licenseContactMiddle: string;
	licenseContactAfter: string;
	/**
	 * The bare `/` is a redirect, not a page — this is the only text on it,
	 * and it shows solely when JS is off *and* the `<meta refresh>` was
	 * ignored *and* the edge worker isn't running. See src/pages/index.astro.
	 */
	continueToSite: string;
}

export const UI: Record<Locale, UIStrings> = {
	en: {
		skipToMain: 'Skip to main content',
		siteNavLabel: 'Site',
		navPhotos: 'Photos',
		navAbout: 'About',
		languageNavLabel: 'Language',
		viewPhotos: 'View photos',
		moreAboutMe: 'More about me',
		opensInNewTab: ' (opens in a new tab)',
		bylineBy: 'by',
		homeLead: 'Photography from wherever I end up.',
		homeTitle: 'Nick Huijgen — Photography',
		homeDescription:
			'Photography by Nick Huijgen, based near Amersfoort, Netherlands: animals, motorsport and fursuits.',
		filterNavLabel: 'Filter photos by tag',
		filterAll: 'All',
		photoCountOne: '{n} photo',
		photoCountOther: '{n} photos',
		photoExpanded: 'Photo expanded',
		photoCollapsed: 'Photo collapsed',
		viewFullPhoto: 'View full photo',
		close: 'Close',
		previousPhoto: 'Previous photo',
		nextPhoto: 'Next photo',
		allRightsReserved: 'All rights reserved.',
		licensing: 'Licensing',
		aboutTitle: 'About',
		projectsHeading: "Things I've built",
		inLanguage: { en: ' (in English)', nl: ' (in Dutch)' },
		notFoundTitle: 'Page not found',
		notFoundBody: "This page doesn't exist.",
		notFoundDescription: "This page doesn't exist.",
		backToHomepage: 'Back to the homepage',
		licenseTitle: 'Photo licensing',
		licenseDescription: 'Licensing terms for photos on this site.',
		licenseTerms:
			'All photos on this site are © Nick Huijgen. All rights reserved — none of them are available under a Creative Commons or other open license.',
		email: 'Email',
		contactBefore: 'Want to use one of my photos, or just get in touch? Email me at ',
		contactMiddle: ' or send me a message on ',
		contactAfter: '.',
		licenseContactBefore: 'Interested in using one? Email ',
		licenseContactMiddle: ' or send me a message on ',
		licenseContactAfter: '.',
		continueToSite: 'Continue to the site',
	},
	nl: {
		skipToMain: 'Naar de hoofdinhoud',
		siteNavLabel: 'Site',
		navPhotos: "Foto's",
		navAbout: 'Over mij',
		languageNavLabel: 'Taal',
		viewPhotos: "Bekijk de foto's",
		moreAboutMe: 'Meer over mij',
		opensInNewTab: ' (opent in een nieuw tabblad)',
		bylineBy: 'door',
		homeLead: "Foto's van overal waar ik terechtkom.",
		homeTitle: 'Nick Huijgen — Fotograaf, regio Amersfoort',
		homeDescription:
			'Fotografie van Nick Huijgen, uit de omgeving van Amersfoort: dieren, motorsport en fursuits.',
		// "op onderwerp", not "op tag": the tags on this site are subjects
		// (dieren, portret), and this string is only ever read aloud — it's
		// the filter nav's accessible name, never visible text.
		filterNavLabel: "Foto's filteren op onderwerp",
		filterAll: 'Alles',
		photoCountOne: '{n} foto',
		photoCountOther: "{n} foto's",
		photoExpanded: 'Foto uitgeklapt',
		photoCollapsed: 'Foto ingeklapt',
		viewFullPhoto: 'Bekijk de volledige foto',
		close: 'Sluiten',
		previousPhoto: 'Vorige foto',
		nextPhoto: 'Volgende foto',
		allRightsReserved: 'Alle rechten voorbehouden.',
		licensing: 'Licenties',
		aboutTitle: 'Over mij',
		projectsHeading: 'Zelf gebouwd',
		inLanguage: { en: ' (in het Engels)', nl: ' (in het Nederlands)' },
		notFoundTitle: 'Pagina niet gevonden',
		notFoundBody: 'Deze pagina bestaat niet.',
		notFoundDescription: 'Deze pagina bestaat niet.',
		backToHomepage: 'Terug naar de startpagina',
		licenseTitle: 'Fotolicenties',
		licenseDescription: "Licentievoorwaarden voor de foto's op deze site.",
		licenseTerms:
			"Alle foto's op deze site zijn © Nick Huijgen. Alle rechten voorbehouden — geen van de foto's is beschikbaar onder een Creative Commons- of andere open licentie.",
		email: 'E-mail',
		contactBefore: 'Wil je een van mijn foto\'s gebruiken, of gewoon contact opnemen? Mail me op ',
		contactMiddle: ' of stuur me een bericht op ',
		contactAfter: '.',
		licenseContactBefore: 'Wil je er een gebruiken? Mail naar ',
		licenseContactMiddle: ' of stuur me een bericht op ',
		licenseContactAfter: '.',
		continueToSite: 'Ga verder naar de site',
	},
};

export function t(lang: Locale) {
	return UI[lang];
}

// `{n}` substitution for the two count strings above. Kept here rather
// than inlined at the call site because PhotoGallery.astro's inline script
// reproduces this same one-liner against the data attributes it reads —
// two copies of a trivial rule beats two copies of a clever one.
export function photoCount(n: number, lang: Locale) {
	const template = n === 1 ? UI[lang].photoCountOne : UI[lang].photoCountOther;
	return template.replace('{n}', String(n));
}
