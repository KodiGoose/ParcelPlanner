const ACCENT_REGEX = /[\u0300-\u036f]/g;
const INVALID_REGEX = /[^a-z0-9+-]|[+-](?![\d\s]|$)/g;
const SPLIT_REGEX = /[^a-z0-9+-]+|[+-](?![\d\s]|$)/;

/*
	Discord limits to 100 characters and 25 displayed entries.
	Maybe should import from universal config in future
*/
const MAX_CHARS = 100;
const MAX_DISPLAY = 25;

const Bracket = Object.freeze({
	EXACT: 1,
	STARTS_WITH: 2,
	INCLUDES: 3,
	NONE: 4
});

/*
	These could be written better and should really be stored in a universal helper file.
	BUT for right now this works fine.

	Random ex string: "Pokémon Grass/Fire-Types -10 + S+"

	Folded: "pokemon grass/fire-types -10 + s+"
	Normalized: "pokemongrassfiretypes-10+s+"
	Split: ["pokemon", "grass", "fire", "types", "-10", "s+"]
*/
const foldAccents = (str) =>
	str.normalize('NFD').replace(ACCENT_REGEX, '').toLowerCase();

const normalizeCharacters = (str) =>
	foldAccents(String(str ?? '')).replace(INVALID_REGEX, '');

const trimString = (str) =>
	String(str ?? '').trim().slice(0, MAX_CHARS);


function cacheEntries(items, mapper) {
	const cachedEntries = [];
	const seen = new Set();

	for (const item of items) {
		const { name, value, tags = [] } = mapper(item);
		const trimmedValue = trimString(value);
		const trimmedName = trimString(name);

		if (!trimmedValue || !trimmedName || seen.has(trimmedValue)) {
			continue;
		}

		seen.add(trimmedValue);

		const keys = new Set();
		const terms = [name, ...tags];

		for (const term of terms) {
			// Mostly redundant but skips regex if needed.
			const termStr = String(term ?? '');

			if (!termStr) {
				continue;
			}

			// 2nd is same output as normalizeCharacters but without duplicate foldAccents call.
			const foldedTerm = foldAccents(termStr);
			const normalizedTerm = foldedTerm.replace(INVALID_REGEX, '');

			if (normalizedTerm) {
				keys.add(normalizedTerm);
			}

			const parts = foldedTerm.split(SPLIT_REGEX);
			for (const part of parts) {
				if (part && part !== '-' && part !== '+') {
					keys.add(part);
				}
			}
		}

		cachedEntries.push({
			item: {
				name: trimmedName,
				value: trimmedValue
			},
			keys: Array.from(keys)
		});
	}

	// Fallback to avoid processing before the user begins typing.
	cachedEntries.default = cachedEntries.slice(0, MAX_DISPLAY).map((entry) => entry.item);
	return cachedEntries;
}

function autoComplete(cachedEntries, rawInput) {
	const query = normalizeCharacters(rawInput);

	if (!query) {
		return cachedEntries.default;
	}

	const exact = [];
	const starts = [];
	const includes = [];

	for (const entry of cachedEntries) {
		let bracket = Bracket.NONE;

		for (const key of entry.keys) {
			if (query === key) {
				bracket = Bracket.EXACT;
				break;
			}
			else if (bracket > Bracket.STARTS_WITH && key.startsWith(query)) {
				bracket = Bracket.STARTS_WITH;
			}
			else if (bracket > Bracket.INCLUDES && key.includes(query)) {
				bracket = Bracket.INCLUDES;
			}
		}

		if (bracket === Bracket.EXACT) {
			exact.push(entry.item);

			if (exact.length === MAX_DISPLAY) {
				break;
			}
		}
		else if (bracket === Bracket.STARTS_WITH && (exact.length + starts.length) < MAX_DISPLAY) {
			starts.push(entry.item);
		}
		else if (bracket === Bracket.INCLUDES && (exact.length + starts.length + includes.length) < MAX_DISPLAY) {
			includes.push(entry.item);
		}
	}

	return [...exact, ...starts, ...includes].slice(0, MAX_DISPLAY);
}

module.exports = {
	cacheEntries,
	autoComplete
};

/*
Example usage since I keep messing it up:

const items = [{
	id: 'entry_id',
	entry: 'entry',
	categories: [{
		id: 'category_id',
		category: 'category'
	}],
	isEnabled: 'is_enabled'
}]

const cachedItems = cacheItems(items, (item) => ({
	name: item.entry,
	value: item.id,
	tags: item.categories?.map((category) => category.category) ?? [];
}));
*/