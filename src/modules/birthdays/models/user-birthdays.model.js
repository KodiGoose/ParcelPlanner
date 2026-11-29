const { DataTypes } = require('sequelize');
const { IANA_TIMEZONES, verifyMonthDay } = require('#utils/time-helper.js');

module.exports = (sequelize) => {
	const UserBirthdays = sequelize.define('user_birthdays', {
		user_id: {
			type: DataTypes.STRING,
			primaryKey: true
		},
		month: {
			type: DataTypes.INTEGER,
			allowNull: false,
			validate: {
				isInt: true,
				min: 1,
				max: 12
			}
		},
		day: {
			type: DataTypes.INTEGER,
			allowNull: false,
			validate: {
				isInt: true,
				min: 1,
				max: 31
			}
		},
		timezone: {
			type: DataTypes.STRING,
			allowNull: true,
			validate: {
				isValidTimezone(timezone) {
					if (!IANA_TIMEZONES.has(timezone)) {
						throw new Error(`[ERROR] Invalid IANA timezone: ${timezone}`);
					}
				}
			}
		}
	},
	{
		validate: {
			isValidDate() {
				if (!verifyMonthDay(this.month, this.day)) {
					throw new Error(`[ERROR] Input day ${this.day} is not within the correct range for the month of ${this.month}.`);
				}
			}
		}
	});

	UserBirthdays.associate = (models) => {
		UserBirthdays.belongsTo(models.users, {
			foreignKey: 'user_id'
		});

		models.users.hasOne(UserBirthdays, {
			foreignKey: 'user_id',
			onDelete: 'CASCADE'
		});
	};

	return UserBirthdays;
};