const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const Roles = sequelize.define('roles', {
		role_id: {
			type: DataTypes.STRING,
			primaryKey: true
		},
		guild_id: {
			type: DataTypes.STRING,
			allowNull: false
		},
		type: {
			type: DataTypes.STRING,
			allowNull: false,
			validate: {
				isIn: {
					args: [['admin', 'mod', 'user', 'other']],
					msg: '[ERROR] Role must be set to admin, mod, user, or other.'
				}
			}
		}
	},
	{
		indexes: [
			{
				fields: ['guild_id', 'type']
			}
		]
	});

	Roles.associate = (models) => {
		Roles.belongsTo(models.guilds, {
			foreignKey: 'guild_id',
			onDelete: 'CASCADE'
		});
	};

	return Roles;
};