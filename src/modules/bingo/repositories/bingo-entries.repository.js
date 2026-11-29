const BaseRepository = require('#utils/database/base.repository.js');

class BingoEntriesRepository extends BaseRepository {
	constructor(featureModels, registry) {
		super(featureModels.bingo_entries);
		this.models = featureModels;
		this.registry = registry;
	}

	get coreModels() {
		return this.registry.getFeatureModels('core');
	}

	// Returns true upon deletion.
	// Simulates onDelete: 'RESTRICT'
	async removeEntry(entryId) {
		const spaceCount = await this.models.bingo_spaces.count({
			where: {
				entry_id: entryId
			}
		});

		if (spaceCount === 0) {
			const deletedCount = await this.destroy({
				where: {
					entry_id: entryId
				}
			});

			return Boolean(deletedCount);
		}
		else if (spaceCount > 0) {
			throw new Error(`[ERROR] Foreign key constraint, bingo entry ${entryId} still used in ${spaceCount} spaces.`);
		}
	}

	// Returns number of deleted entries.
	async removeGuildEntries(guildId) {
		const spaceCount = await models.bingo_spaces.count({
			where: {
				entry_id: entryId
			}
		});

		if (spaceCount === 0) {
			const deletedCount = await this.destroy({
				where: {
					guild_id: guildId
				}
			});

			return deletedCount;
		}
		else if (spaceCount > 0) {
			throw new Error(`[ERROR] Foreign key constraint, bingo entry ${entryId} still used in ${spaceCount} spaces.`);
		}
	}

	async setEntryState(entryId, entryState) {
		if (typeof entryState === 'boolean') {
			const [ updatedCount ] = await this.update({
				is_enabled: entryState
			},
			{
				where: {
					entry_id: entryId
				}
			});

			return Boolean(updatedCount);
		}
		else {
			throw new Error('[ERROR] Can only set entry states to boolean values!');
		}
	}

	async setGuildEntriesStates(guildId, entryState) {
		if (typeof entryState === 'boolean') {
			const [ updatedCount ] = await this.update({
				is_enabled: entryState
			},
			{
				where: {
					guild_id: guildId
				}
			});

			return Boolean(updatedCount);
		}
		else {
			throw new Error('[ERROR] Can only set entry states to boolean values!');
		}
	}

	/* 
		This doesnt need to return guilds, others probably need changed too
	*/
	async getGuildEntries(guildId) {
		const rows = await this.findAll({
			where: {
				guild_id: guildId
			},
			limit: 500,
			include: [{
				model: this.coreModels.guilds,
				required: true
			}],
			order: [[this.coreModels.guilds, 'name', 'ASC']],
			raw: true,
			nest: true
		});

		return rows.map(row => ({
			id: row.entry_id,
			guild: row.guild?.name || 'Unknown!',
			entry: row.entry,
			is_enabled: row.is_enabled
		}));
	}

	async getCountByGuild(guildId) {
		return await this.count({
			where: {
				guild_id: guildId
			}
		});
	}

	async getEntryCategories(entryId) {
		const raw_entry = await this.findOne({
			where: {
				entry_id: entryId
			},
			attributes: [
				'entry_id',
				'entry',
				'is_enabled'
			],
			include: [{
				model: this.models.bingo_categories,
				attributes: [
					'category_id',
					'category'
				],
				through: {
					attributes: []
				},
				required: false
			}],
			order: [[this.models.bingo_categories, 'category', 'ASC']]
		});

		if (raw_entry !== null) {
			const entry = raw_entry.toJSON();

			return {
				id: entry.entry_id,
				entry: entry.entry,
				categories: entry.bingo_categories?.map(category => ({
					id: category.category_id,
					category: category.category
				})) || [],
				is_enabled: entry.is_enabled
			};
		}
		else {
			return null;
		}
	}

	async createGuildEntry(guildId, entryName, isEnabled = true) {
		
		const rawEntry = await this.create({
			guild_id: guildId,
			entry: entryName,
			is_enabled: isEnabled
		});

		const entry = rawEntry.toJSON();

		return {
			id: entry.entry_id,
			entry: entry.entry,
			
		};
	}
};

module.exports = BingoEntriesRepository;