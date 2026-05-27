/**
 * Generates a URL-friendly slug from a string.
 * @param {string} text - The text to slugify.
 * @returns {string} - The slugified text.
 */
export const slugify = (text) => {
    if (!text) return '';
    return text
        .toString()
        .toLowerCase()
        .trim()
        .normalize('NFD') // Support accented characters
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-');
};

/**
 * Helper to generate player URL path.
 */
export const getPlayerPath = (nombre, apellido, seasonId = null) => {
    const fullName = `${nombre} ${apellido || ''}`.trim();
    return seasonId ? `/player/${slugify(fullName)}?season_id=${seasonId}` : `/player/${slugify(fullName)}`;
};

export const getPlayerPathById = (id, seasonId = null) => {
    return seasonId ? `/player/${id}?season_id=${seasonId}` : `/player/${id}`;
};

/**
 * Helper to generate team URL path.
 */
export const getTeamPath = (nombre) => {
    return `/team/${slugify(nombre)}`;
};

export const getTeamPathById = (id, seasonId = null) => {
    return seasonId ? `/team/${id}?season_id=${seasonId}` : `/team/${id}`;
};
