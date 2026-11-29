const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const GuildUserBirthdays = sequelize.define('guild_user_birthdays', {
		guild_id: {
			type: DataTypes.STRING,
			primaryKey: true
		},
		user_id: {
			type: DataTypes.STRING,
			allowNull: false
		},
		share_birthday: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: true
		},
		last_celebrated_year: {
			type: DataTypes.INTEGER,
			allowNull: true
		}
	});

	GuildUserBirthdays.associate = (models) => {
		GuildUserBirthdays.belongsTo(models.guilds, {
			foreignKey: 'guild_id'
		});

		GuildUserBirthdays.belongsTo(models.users, {
			foreignKey: 'user_id'
		});

		models.guilds.hasMany(GuildUserBirthdays, {
			foreignKey: 'guild_id',
			onDelete: 'CASCADE'
		});

		models.users.hasMany(GuildUserBirthdays, {
			foreignKey: 'user_id',
			onDelete: 'CASCADE'
		});
	};

	return GuildUserBirthdays;
};