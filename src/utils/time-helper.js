const MAX_DAYS_PER_MONTH = new Uint8Array([31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
const IANA_TIMEZONES = new Set(Intl.supportedValuesOf('timeZone'));

const MONTHS = Object.assign(Object.create(null), {
	jan: 0, january: 0,
	feb: 1, february: 1,
	mar: 2, march: 2,
	apr: 3, april: 3,
	may: 4,
	jun: 5, june: 5,
	jul: 6, july: 6,
	aug: 7, august: 7,
	sep: 8, september: 8,
	oct: 9, october: 9,
	nov: 10, november: 10,
	dec: 11, december: 11
});

const monthToInt = (month) =>
	MONTHS[month.trim().toLowerCase()] ?? null;

/*
	Including a year allows checking for leap years.
	Not using it atm but wasn't difficult to add.
*/
function verifyMonthDay(month, day, year = null) {
	if (!Number.isInteger(day) || (day < 1 || day > 31)) {
		return false;
	}

	let monthIndex;
	if (Number.isInteger(month) && (month >= 1 && month <= 12)) {
		monthIndex = month - 1;
	}
	else if (typeof month === 'string') {
		monthIndex = monthToInt(month);

		if (monthIndex === null) {
			return false;
		}
	}

	if (year === null) {
		return day <= MAX_DAYS_PER_MONTH[monthIndex];
	}

	if (Number.isInteger(year)) {
		const date = new Date(year, monthIndex, day);
		date.setFullYear(year);

		const dateCheck = (
			date.getFullYear() === year &&
			date.getMonth() === monthIndex &&
			date.getDate() === day
		);

		return dateCheck;
	}
	else {
		return false;
	}
}

module.exports = {
	IANA_TIMEZONES,
	verifyMonthDay
};