const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/[^\s]+$/i;
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

const optionalText = (value, maxLength, field, errors) => {
    if (value === undefined || value === null || String(value).trim() === "") return null;
    const text = String(value).trim();
    if (text.length > maxLength) errors[field] = `Must be ${maxLength} characters or fewer`;
    return text;
};

const validateSchoolProfile = (input = {}) => {
    const errors = {};
    const school_name = optionalText(input.school_name, 150, "school_name", errors);
    const timezone = optionalText(input.timezone, 64, "timezone", errors);

    if (!school_name) errors.school_name = "School name is required";
    if (!timezone) errors.timezone = "Timezone is required";

    const profile = {
        school_name,
        legal_name: optionalText(input.legal_name, 200, "legal_name", errors),
        education_board: optionalText(input.education_board, 100, "education_board", errors),
        email: optionalText(input.email, 120, "email", errors),
        phone: optionalText(input.phone, 30, "phone", errors),
        website: optionalText(input.website, 255, "website", errors),
        registration_number: optionalText(input.registration_number, 100, "registration_number", errors),
        address: optionalText(input.address, 5000, "address", errors),
        motto: optionalText(input.motto, 255, "motto", errors),
        logo_url: optionalText(input.logo_url, 255, "logo_url", errors),
        brand_primary_color: optionalText(input.brand_primary_color, 7, "brand_primary_color", errors),
        brand_secondary_color: optionalText(input.brand_secondary_color, 7, "brand_secondary_color", errors),
        timezone,
    };

    if (profile.email && !EMAIL_PATTERN.test(profile.email)) errors.email = "Enter a valid email address";
    ["website", "logo_url"].forEach((field) => {
        if (profile[field] && !URL_PATTERN.test(profile[field])) errors[field] = "Enter a valid http(s) URL";
    });
    ["brand_primary_color", "brand_secondary_color"].forEach((field) => {
        if (profile[field] && !COLOR_PATTERN.test(profile[field])) errors[field] = "Use a six-digit hex color, for example #1A73E8";
    });

    return { valid: Object.keys(errors).length === 0, errors, value: profile };
};

module.exports = { validateSchoolProfile };
