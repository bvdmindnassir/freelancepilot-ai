import type {
  CurrencyCode,
  FreelancerProfileRecord,
  ProfileFieldErrors,
  ProfileFormValues,
} from "@/types";

export const SUPPORTED_CURRENCIES: ReadonlyArray<{
  code: CurrencyCode;
  label: string;
}> = [
  { code: "USD", label: "USD — US Dollar ($)" },
  { code: "EUR", label: "EUR — Euro (€)" },
  { code: "GBP", label: "GBP — British Pound (£)" },
  { code: "CAD", label: "CAD — Canadian Dollar (CA$)" },
  { code: "AUD", label: "AUD — Australian Dollar (A$)" },
  { code: "AED", label: "AED — UAE Dirham" },
  { code: "SAR", label: "SAR — Saudi Riyal" },
  { code: "EGP", label: "EGP — Egyptian Pound" },
  { code: "KES", label: "KES — Kenyan Shilling" },
  { code: "INR", label: "INR — Indian Rupee (₹)" },
  { code: "JPY", label: "JPY — Japanese Yen (¥)" },
  { code: "SGD", label: "SGD — Singapore Dollar (S$)" },
];

const ALLOWED_CURRENCY_SET = new Set<string>(
  SUPPORTED_CURRENCIES.map((item) => item.code)
);

export const MAX_SKILLS = 30;
export const MAX_SKILL_LENGTH = 40;

export function isValidCurrencyCode(value: string): value is CurrencyCode {
  return ALLOWED_CURRENCY_SET.has(value);
}

export function formatHourlyRate(amount: number, currency: CurrencyCode): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export function recordToFormValues(
  record: FreelancerProfileRecord
): ProfileFormValues {
  return {
    fullName: record.full_name,
    professionalTitle: record.professional_title,
    biography: record.biography ?? "",
    skills: Array.isArray(record.skills) ? record.skills : [],
    yearsOfExperience: Number(record.years_of_experience) || 0,
    portfolioUrl: record.portfolio_url ?? "",
    hourlyRate: Number(record.hourly_rate) || 0,
    country: record.country,
    preferredCurrency: isValidCurrencyCode(record.preferred_currency)
      ? record.preferred_currency
      : "USD",
  };
}

export function validateProfileValues(input: {
  fullName: string;
  professionalTitle: string;
  biography: string;
  skills: string[];
  yearsOfExperienceRaw: string;
  portfolioUrl: string;
  hourlyRateRaw: string;
  country: string;
  preferredCurrency: string;
}): {
  fieldErrors: ProfileFieldErrors;
  sanitized: ProfileFormValues | null;
} {
  const fieldErrors: ProfileFieldErrors = {};

  const fullName = input.fullName.trim();
  if (!fullName) {
    fieldErrors.fullName = "Full name is required.";
  } else if (fullName.length < 2) {
    fieldErrors.fullName = "Full name must be at least 2 characters.";
  } else if (fullName.length > 120) {
    fieldErrors.fullName = "Full name must be 120 characters or fewer.";
  }

  const professionalTitle = input.professionalTitle.trim();
  if (!professionalTitle) {
    fieldErrors.professionalTitle = "Professional title is required.";
  } else if (professionalTitle.length < 2) {
    fieldErrors.professionalTitle = "Professional title must be at least 2 characters.";
  } else if (professionalTitle.length > 120) {
    fieldErrors.professionalTitle = "Professional title must be 120 characters or fewer.";
  }

  const biography = input.biography.trim();
  if (biography.length > 2000) {
    fieldErrors.biography = "Biography must be 2,000 characters or fewer.";
  }

  const cleanedSkills: string[] = [];
  const seenSkills = new Set<string>();
  for (const raw of input.skills) {
    const skill = raw.trim();
    if (!skill) continue;
    if (skill.length > MAX_SKILL_LENGTH) {
      fieldErrors.skills = `Each skill must be ${MAX_SKILL_LENGTH} characters or fewer.`;
      break;
    }
    const key = skill.toLowerCase();
    if (!seenSkills.has(key)) {
      seenSkills.add(key);
      cleanedSkills.push(skill);
    }
  }
  if (cleanedSkills.length > MAX_SKILLS) {
    fieldErrors.skills = `You can add up to ${MAX_SKILLS} skills.`;
  }

  const yearsTrimmed = input.yearsOfExperienceRaw.trim();
  const yearsParsed = yearsTrimmed === "" ? NaN : Number(yearsTrimmed);
  if (!Number.isInteger(yearsParsed) || yearsParsed < 0 || yearsParsed > 70) {
    fieldErrors.yearsOfExperience =
      "Enter a whole number of years between 0 and 70.";
  }

  let portfolioUrl = input.portfolioUrl.trim();
  if (portfolioUrl) {
    try {
      const parsedUrl = new URL(portfolioUrl);
      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        fieldErrors.portfolioUrl = "Portfolio URL must start with https:// or http://.";
      } else {
        portfolioUrl = parsedUrl.toString();
      }
    } catch {
      fieldErrors.portfolioUrl =
        "Enter a valid URL (e.g., https://yourportfolio.com).";
    }
  }

  const rateTrimmed = input.hourlyRateRaw.trim();
  const rateParsed = rateTrimmed === "" ? NaN : Number(rateTrimmed);
  if (!Number.isFinite(rateParsed) || rateParsed < 0 || rateParsed > 100000) {
    fieldErrors.hourlyRate = "Enter a valid hourly rate between 0 and 100,000.";
  }

  const country = input.country.trim();
  if (!country) {
    fieldErrors.country = "Country is required.";
  } else if (country.length < 2) {
    fieldErrors.country = "Enter a valid country name.";
  } else if (country.length > 80) {
    fieldErrors.country = "Country must be 80 characters or fewer.";
  }

  const currencyCode = input.preferredCurrency.trim().toUpperCase();
  if (!isValidCurrencyCode(currencyCode)) {
    fieldErrors.preferredCurrency = "Please select a supported currency.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, sanitized: null };
  }

  return {
    fieldErrors: {},
    sanitized: {
      fullName,
      professionalTitle,
      biography,
      skills: cleanedSkills,
      yearsOfExperience: yearsParsed,
      portfolioUrl,
      hourlyRate: Math.round(rateParsed * 100) / 100,
      country,
      preferredCurrency: currencyCode as CurrencyCode,
    },
  };
}

export function calculateProfileCompletion(values: ProfileFormValues): number {
  const checks = [
    values.fullName.trim().length >= 2,
    values.professionalTitle.trim().length >= 2,
    values.biography.trim().length >= 20,
    values.skills.length > 0,
    values.yearsOfExperience > 0,
    values.portfolioUrl.trim().length > 0,
    values.hourlyRate > 0,
    values.country.trim().length >= 2,
    Boolean(values.preferredCurrency),
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}
