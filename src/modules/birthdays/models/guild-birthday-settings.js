const { DataTypes } = require('sequelize');
const { IANA_TIMEZONES } = require('#utils/time-helper.js');

module.exports = (sequelize) => {
	const GuildBirthdaySettings = sequelize.define('guild_birthday_settings', {
		guild_id: {
			type: DataTypes.STRING,
			primaryKey: true
		},
		fallback_timezone: {
			type: DataTypes.STRING,
			allowNull: false,
			defaultValue: 'Etc/UTC',
			validate: {
				isValidTimezone(timezone) {
					if (!IANA_TIMEZONES.has(timezone)) {
						throw new Error(`[ERROR] Invalid IANA timezone: ${timezone}`);
					}
				}
			}
		},
		allow_user_timezone: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: true
		},
		ping_role: {
			type: DataTypes.STRING,
			allowNull: true
		},
		announcement_channel_id: {
			type: DataTypes.STRING,
			allowNull: true
		},
		log_channel_id: {
			type: DataTypes.STRING,
			allowNull: true
		}
	});

	GuildBirthdaySettings.associate = (models) => {
		GuildBirthdaySettings.belongsTo(models.guilds, {
			foreignKey: 'guild_id'
		});

		GuildBirthdaySettings.belongsTo(models.roles, {
			foreignKey: 'ping_role',
			targetKey: 'role_id'
		});

		GuildBirthdaySettings.belongsTo(models.channels, {
			foreignKey: 'announcement_channel_id',
			targetKey: 'channel_id',
			as: 'announcement_channel'
		});

		GuildBirthdaySettings.belongsTo(models.channels, {
			foreignKey: 'log_channel_id',
			targetKey: 'channel_id',
			as: 'log_channel'
		});

		models.guilds.hasOne(GuildBirthdaySettings, {
			foreignKey: 'guild_id',
			onDelete: 'CASCADE'
		});

		models.roles.hasOne(GuildBirthdaySettings, {
			foreignKey: 'ping_role',
			sourceKey: 'role_id',
			onDelete: 'SET NULL'
		});

		models.channels.hasOne(GuildBirthdaySettings, {
			foreignKey: 'announcement_channel_id',
			sourceKey: 'channel_id',
			onDelete: 'SET NULL',
			as: 'birthday_announcement_channel'
		});

		models.channels.hasOne(GuildBirthdaySettings, {
			foreignKey: 'log_channel_id',
			sourceKey: 'channel_id',
			onDelete: 'SET NULL',
			as: 'birthday_log_channel'
		});
	};

	return GuildBirthdaySettings;
};