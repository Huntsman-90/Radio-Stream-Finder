export interface CountryOption {
  code: string;
  nameRu: string;
  nameEn: string;
  aliases?: string;
  stationCount?: number;
}

const PRIORITY_COUNTRIES: CountryOption[] = [
  { code: 'UA', nameRu: 'Украина', nameEn: 'Ukraine' },
  { code: 'US', nameRu: 'США', nameEn: 'United States', aliases: 'Соединенные Штаты Америка USA America' },
  { code: 'GB', nameRu: 'Великобритания', nameEn: 'United Kingdom', aliases: 'Англия Британия UK Britain England' },
  { code: 'DE', nameRu: 'Германия', nameEn: 'Germany', aliases: 'ФРГ Deutschland' },
  { code: 'FR', nameRu: 'Франция', nameEn: 'France' },
  { code: 'PL', nameRu: 'Польша', nameEn: 'Poland', aliases: 'Polska' },
  { code: 'NL', nameRu: 'Нидерланды', nameEn: 'Netherlands', aliases: 'Голландия Holland' },
  { code: 'JP', nameRu: 'Япония', nameEn: 'Japan', aliases: 'Nippon' },
  { code: 'CA', nameRu: 'Канада', nameEn: 'Canada' },
  { code: 'CH', nameRu: 'Швейцария', nameEn: 'Switzerland', aliases: 'Schweiz Suisse' },
  { code: 'RU', nameRu: 'Россия', nameEn: 'Russia', aliases: 'РФ Russian Federation' },
  { code: 'ES', nameRu: 'Испания', nameEn: 'Spain', aliases: 'Espana España' },
  { code: 'IT', nameRu: 'Италия', nameEn: 'Italy', aliases: 'Italia' },
  { code: 'BR', nameRu: 'Бразилия', nameEn: 'Brazil', aliases: 'Brasil' },
  { code: 'AU', nameRu: 'Австралия', nameEn: 'Australia' },
  { code: 'SE', nameRu: 'Швеция', nameEn: 'Sweden', aliases: 'Sverige' },
  { code: 'NO', nameRu: 'Норвегия', nameEn: 'Norway', aliases: 'Norge' },
  { code: 'FI', nameRu: 'Финляндия', nameEn: 'Finland', aliases: 'Suomi' },
  { code: 'AT', nameRu: 'Австрия', nameEn: 'Austria', aliases: 'Osterreich' },
  { code: 'BE', nameRu: 'Бельгия', nameEn: 'Belgium' },
  { code: 'CZ', nameRu: 'Чехия', nameEn: 'Czechia', aliases: 'Czech Republic Чешская Республика' },
  { code: 'PT', nameRu: 'Португалия', nameEn: 'Portugal' },
  { code: 'GR', nameRu: 'Греция', nameEn: 'Greece' },
  { code: 'TR', nameRu: 'Турция', nameEn: 'Turkey', aliases: 'Turkiye Türkiye' },
  { code: 'KR', nameRu: 'Южная Корея', nameEn: 'South Korea', aliases: 'Корея Республика Корея Korea' },
  { code: 'IN', nameRu: 'Индия', nameEn: 'India' },
  { code: 'MX', nameRu: 'Мексика', nameEn: 'Mexico' },
  { code: 'AR', nameRu: 'Аргентина', nameEn: 'Argentina' },
  { code: 'IE', nameRu: 'Ирландия', nameEn: 'Ireland' },
  { code: 'DK', nameRu: 'Дания', nameEn: 'Denmark' },
  { code: 'NZ', nameRu: 'Новая Зеландия', nameEn: 'New Zealand' },
  { code: 'IL', nameRu: 'Израиль', nameEn: 'Israel' },
  { code: 'KZ', nameRu: 'Казахстан', nameEn: 'Kazakhstan' },
  { code: 'BY', nameRu: 'Беларусь', nameEn: 'Belarus', aliases: 'Белоруссия' },
  { code: 'GE', nameRu: 'Грузия', nameEn: 'Georgia' },
  { code: 'AM', nameRu: 'Армения', nameEn: 'Armenia' },
  { code: 'AZ', nameRu: 'Азербайджан', nameEn: 'Azerbaijan' },
  { code: 'UZ', nameRu: 'Узбекистан', nameEn: 'Uzbekistan' },
  { code: 'MD', nameRu: 'Молдова', nameEn: 'Moldova', aliases: 'Молдавия' },
  { code: 'LT', nameRu: 'Литва', nameEn: 'Lithuania' },
  { code: 'LV', nameRu: 'Латвия', nameEn: 'Latvia' },
  { code: 'EE', nameRu: 'Эстония', nameEn: 'Estonia' },
  { code: 'RO', nameRu: 'Румыния', nameEn: 'Romania' },
  { code: 'BG', nameRu: 'Болгария', nameEn: 'Bulgaria' },
  { code: 'HU', nameRu: 'Венгрия', nameEn: 'Hungary' },
  { code: 'SK', nameRu: 'Словакия', nameEn: 'Slovakia' },
  { code: 'HR', nameRu: 'Хорватия', nameEn: 'Croatia' },
  { code: 'RS', nameRu: 'Сербия', nameEn: 'Serbia' },
  { code: 'SI', nameRu: 'Словения', nameEn: 'Slovenia' },
  { code: 'CN', nameRu: 'Китай', nameEn: 'China', aliases: 'КНР' },
  { code: 'TW', nameRu: 'Тайвань', nameEn: 'Taiwan' },
  { code: 'TH', nameRu: 'Таиланд', nameEn: 'Thailand' },
  { code: 'VN', nameRu: 'Вьетнам', nameEn: 'Vietnam' },
  { code: 'ID', nameRu: 'Индонезия', nameEn: 'Indonesia' },
  { code: 'PH', nameRu: 'Филиппины', nameEn: 'Philippines' },
  { code: 'MY', nameRu: 'Малайзия', nameEn: 'Malaysia' },
  { code: 'SG', nameRu: 'Сингапур', nameEn: 'Singapore' },
  { code: 'AE', nameRu: 'ОАЭ', nameEn: 'United Arab Emirates', aliases: 'Эмираты UAE Дубай' },
  { code: 'SA', nameRu: 'Саудовская Аравия', nameEn: 'Saudi Arabia' },
  { code: 'EG', nameRu: 'Египет', nameEn: 'Egypt' },
  { code: 'ZA', nameRu: 'ЮАР', nameEn: 'South Africa' },
  { code: 'NG', nameRu: 'Нигерия', nameEn: 'Nigeria' },
  { code: 'MA', nameRu: 'Марокко', nameEn: 'Morocco' },
  { code: 'CL', nameRu: 'Чили', nameEn: 'Chile' },
  { code: 'CO', nameRu: 'Колумбия', nameEn: 'Colombia' },
  { code: 'PE', nameRu: 'Перу', nameEn: 'Peru' },
  { code: 'VE', nameRu: 'Венесуэла', nameEn: 'Venezuela' },
  { code: 'EC', nameRu: 'Эквадор', nameEn: 'Ecuador' },
  { code: 'UY', nameRu: 'Уругвай', nameEn: 'Uruguay' },
  { code: 'CU', nameRu: 'Куба', nameEn: 'Cuba' },
  { code: 'DO', nameRu: 'Доминикана', nameEn: 'Dominican Republic' },
  { code: 'IS', nameRu: 'Исландия', nameEn: 'Iceland' },
  { code: 'LU', nameRu: 'Люксембург', nameEn: 'Luxembourg' },
  { code: 'CY', nameRu: 'Кипр', nameEn: 'Cyprus' },
  { code: 'MT', nameRu: 'Мальта', nameEn: 'Malta' },
];

const EXTRA_COUNTRY_CODES = [
  'AD', 'AF', 'AG', 'AI', 'AL', 'AO', 'AQ', 'AS', 'AW', 'BA', 'BB', 'BD', 'BF', 'BH', 'BI', 'BJ',
  'BM', 'BN', 'BO', 'BS', 'BT', 'BW', 'BZ', 'CD', 'CF', 'CG', 'CI', 'CK', 'CM', 'CR', 'CV', 'CW',
  'DJ', 'DM', 'DZ', 'ER', 'ET', 'FJ', 'FK', 'FM', 'FO', 'GA', 'GD', 'GF', 'GG', 'GH', 'GI', 'GL',
  'GM', 'GN', 'GP', 'GQ', 'GT', 'GU', 'GW', 'GY', 'HK', 'HN', 'HT', 'IM', 'IQ', 'IR', 'JE', 'JM',
  'JO', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KW', 'KY', 'LA', 'LB', 'LC', 'LI', 'LK', 'LR',
  'LS', 'LY', 'MC', 'ME', 'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS',
  'MU', 'MV', 'MW', 'MZ', 'NA', 'NC', 'NE', 'NF', 'NI', 'NP', 'NR', 'NU', 'OM', 'PA', 'PF', 'PG',
  'PK', 'PM', 'PR', 'PS', 'PW', 'PY', 'QA', 'RE', 'RW', 'SB', 'SC', 'SD', 'SH', 'SL', 'SM', 'SN',
  'SO', 'SR', 'SS', 'ST', 'SV', 'SX', 'SY', 'SZ', 'TC', 'TD', 'TG', 'TJ', 'TL', 'TM', 'TN', 'TO',
  'TT', 'TV', 'TZ', 'UG', 'VA', 'VC', 'VG', 'VI', 'VU', 'WF', 'WS', 'YE', 'YT', 'ZM', 'ZW',
];

function createDisplayNames(locale: string): Intl.DisplayNames | null {
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      return new Intl.DisplayNames([locale], { type: 'region' });
    }
  } catch {
    // Fallback below
  }
  return null;
}

function buildAllCountries(): CountryOption[] {
  const ruDisplay = createDisplayNames('ru');
  const enDisplay = createDisplayNames('en');
  const seen = new Set(PRIORITY_COUNTRIES.map((c) => c.code));
  const extra: CountryOption[] = [];

  for (const code of EXTRA_COUNTRY_CODES) {
    if (seen.has(code)) continue;
    seen.add(code);
    const nameRu = ruDisplay?.of(code) || code;
    const nameEn = enDisplay?.of(code) || code;
    extra.push({ code, nameRu, nameEn });
  }

  extra.sort((a, b) => a.nameRu.localeCompare(b.nameRu, 'ru'));
  return [...PRIORITY_COUNTRIES, ...extra];
}

export const ALL_COUNTRIES: CountryOption[] = buildAllCountries();

export function getCountryByCode(code: string): CountryOption | undefined {
  const upper = code.trim().toUpperCase();
  return ALL_COUNTRIES.find((c) => c.code === upper);
}

export function formatCountryLabel(country: CountryOption): string {
  return `${country.nameRu} (${country.code})`;
}

export function filterCountryOptions(
  countries: CountryOption[],
  rawQuery: string
): CountryOption[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return countries;

  const exactCode: CountryOption[] = [];
  const startsWith: CountryOption[] = [];
  const includes: CountryOption[] = [];

  for (const c of countries) {
    const code = c.code.toLowerCase();
    const ru = c.nameRu.toLowerCase();
    const en = c.nameEn.toLowerCase();
    const aliases = (c.aliases || '').toLowerCase();

    if (code === q || ru === q || en === q) {
      exactCode.push(c);
    } else if (ru.startsWith(q) || en.startsWith(q) || aliases.split(/\s+/).some((a) => a.startsWith(q))) {
      startsWith.push(c);
    } else if (ru.includes(q) || en.includes(q) || aliases.includes(q) || code.includes(q)) {
      includes.push(c);
    }
  }

  return [...exactCode, ...startsWith, ...includes];
}

export function resolveCountryInput(
  countries: CountryOption[],
  rawInput: string
): { code: string; freeText: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) return { code: '', freeText: '' };

  // Match formatted label like "Украина (UA)" or "Бразилия (BR)"
  const parenMatch = trimmed.match(/\(([A-Za-z]{2})\)\s*$/);
  if (parenMatch) {
    const found = countries.find((c) => c.code === parenMatch[1].toUpperCase());
    if (found) return { code: found.code, freeText: '' };
  }

  const q = trimmed.toLowerCase();

  // Exact match by code, Russian name, English name, or alias token
  const exact = countries.find(
    (c) =>
      c.code.toLowerCase() === q ||
      c.nameRu.toLowerCase() === q ||
      c.nameEn.toLowerCase() === q ||
      (c.aliases || '')
        .toLowerCase()
        .split(/\s+/)
        .some((alias) => alias && alias === q)
  );
  if (exact) {
    return { code: exact.code, freeText: '' };
  }

  // Unique prefix match (e.g. "Браз" -> BR even though "Конго - Браззавиль" contains "браз")
  const startsWithMatches = countries.filter((c) => {
    const ru = c.nameRu.toLowerCase();
    const en = c.nameEn.toLowerCase();
    const aliases = (c.aliases || '').toLowerCase().split(/\s+/).filter(Boolean);
    return ru.startsWith(q) || en.startsWith(q) || aliases.some((a) => a.startsWith(q));
  });
  if (startsWithMatches.length === 1) {
    return { code: startsWithMatches[0].code, freeText: '' };
  }

  // Unique substring match (e.g. "Португал" -> PT, "Бразил" -> BR)
  const matches = filterCountryOptions(countries, trimmed);
  if (matches.length === 1) {
    return { code: matches[0].code, freeText: '' };
  }

  // Otherwise pass free-text country name so Radio Browser can still search by `country=`
  return { code: '', freeText: trimmed };
}

export function mergeCountryCounts(
  baseCountries: CountryOption[],
  apiCounts: Array<{ name?: string; stationcount?: number }>
): CountryOption[] {
  const countMap = new Map<string, number>();
  for (const item of apiCounts) {
    const code = (item.name || '').trim().toUpperCase();
    if (code.length === 2 && typeof item.stationcount === 'number') {
      countMap.set(code, item.stationcount);
    }
  }

  const knownCodes = new Set(baseCountries.map((c) => c.code));
  const ruDisplay = createDisplayNames('ru');
  const enDisplay = createDisplayNames('en');

  const updated = baseCountries.map((c) => ({
    ...c,
    stationCount: countMap.get(c.code),
  }));

  for (const [code, stationCount] of countMap.entries()) {
    if (!knownCodes.has(code) && stationCount > 0) {
      updated.push({
        code,
        nameRu: ruDisplay?.of(code) || code,
        nameEn: enDisplay?.of(code) || code,
        stationCount,
      });
    }
  }

  return updated;
}
