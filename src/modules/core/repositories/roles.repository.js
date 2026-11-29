const BaseRepository = require('#utils/database/base.repository.js');

class RolesRepository extends BaseRepository {
	constructor(featureModels, registry) {
		super(featureModels.channels);
		this.coreModels = featureModels;
		this.registry = registry;
	}

	async getGuildRolesByType(guildId, type) {
		const rows = await this.findAll({
			where: {
				guild_id: guildId,
				type: type
			},
			attributes: ['role_id', 'type'],
			limit: 250,
			raw: true
		});

		return rows.map(row => ({
			id: row.entry_id,
			type: row.type
		}));
	}

	async getGuildRoles(guildId) {
		const rows = await this.findAll({
			where: {
				guild_id: guildId
			},
			attributes: ['role_id', 'type'],
			limit: 250,
			raw: true
		});

		return rows.map(row => ({
			id: row.entry_id,
			type: row.type
		}));
	}
};

module.exports = RolesRepository;