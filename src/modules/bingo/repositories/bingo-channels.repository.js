const BaseRepository = require('#utils/database/base.repository.js');

class BingoChannelsRepository extends BaseRepository {
	constructor(featureModels, registry) {
		super(featureModels.bingo_channels);
		this.registry = registry;
	}

	get coreModels() {
		return this.registry.getFeatureModels('core');
	}

	async #cleanupUnusedChannels(guildId) {
		return await this.destroy({
			where: {
				guild_id: guildId,
				is_log: false,
				is_play: false
			}
		});
	}

	async #cleanupUnusedChannel(channelId) {
		return await this.destroy({
			where: {
				channel_id: channelId,
				is_log: false,
				is_play: false
			}
		});
	}

	async getGuildBingoChannels(guildId) {
		const rows = await this.findAll({
			where: {
				guild_id: guildId
			},
			limit: 500,
			include: [{
				model: this.coreModels.channels,
				required: true
			}],
			order: [[this.coreModels.channels, 'name', 'ASC']],
			raw: true,
			nest: true
		});

		return rows.map(row => ({
			id: row.channel_id,
			name: row.channel?.name || 'Unknown!',
			is_log: row.is_log,
			is_play: row.is_play
		}));
	}

	async getGuildLogChannel(guildId) {
		const row = await this.findOne({
			where: {
				guild_id: guildId,
				is_log: true
			},
			attributes: [
				'channel_id',
				'is_log',
				'is_play'
			],
			include: [{
				model: this.coreModels.channels,
				attributes: ['name']
				required: true
			}],
			order: [[this.coreModels.channels, 'name', 'ASC']],
			raw: true,
			nest: true
		});

		if (row !== null) {
			return {
				id: row.channel_id,
				name: row.channel?.name || 'Unknown!',
				is_log: row.is_log,
				is_play: row.is_play
			};
		}
		else {
			return null;
		}
	}

	async getGuildPlayChannels(guildId) {
		const rows = await this.findAll({
			where: {
				guild_id: guildId,
				is_play: true
			},
			attributes: [
				'channel_id',
				'is_log',
				'is_play'
			],
			limit: 500,
			include: [{
				model: this.coreModels.channels,
				attributes: ['name']
				required: true
			}],
			order: [[this.coreModels.channels, 'name', 'ASC']],
			raw: true,
			nest: true
		});

		return rows.map(row => ({
			id: row.channel_id,
			name: row.channel?.name || 'Unknown!',
			is_log: row.is_log,
			is_play: row.is_play
		}));
	}

	async setLogChannel(channelId, guildId) {
		return this.model.sequelize.transaction(async (t) => {
			const [ updatedCount ] = await this.update({
				is_log: false
			},
			{
				where: {
					guild_id: guildId,
					is_log: true
				},
				transaction: t
			});

			const deletedCount = await this.destroy({
				where: {
					guild_id: guildId,
					is_log: false,
					is_play: false
				},
				transaction: t
			});

			const [ , was_created ] = await this.upsert({
				channel_id: channelId,
				guild_id: guildId,
				is_log: true
			},
			{
				transaction: t
			});

			return [ Boolean(updatedCount), Boolean(deletedCount), was_created ];
		});
	}

	async setPlayChannel(channelId, guildId) {
		const [ , was_created ] = await this.upsert({
			channel_id: channelId,
			guild_id: guildId,
			is_play: true
		});

		return was_created;
	}

	async removePlayChannel(channelId) {
		const updatedCount = await this.update({
			is_play: false
		},
		{
			where: {
				channel_id: channelId,
				is_play: true
			}
		});

		const deletedCount = await this.#cleanupUnusedChannel(guildId);

		return [Boolean(updatedCount), Boolean(deletedCount)];
	}

	async removeGuildPlayChannels(guildId) {
		const [ updatedCount ] = await this.update({
			is_play: false
		},
		{
			where: {
				guild_id: guildId,
				is_play: true
			}
		});

		const deletedCount = await this.#cleanupUnusedChannels(guildId);

		return [updatedCount, deletedCount];
	}

	async removeGuildLogChannel(guildId) {
		const [ updatedCount ] = await this.update({
			is_log: false
		},
		{
			where: {
				guild_id: guildId,
				is_log: true
			}
		});

		const deletedCount = await this.#cleanupUnusedChannels(guildId);

		return [Boolean(updatedCount), Boolean(deletedCount)];
	}
};

module.exports = BingoChannelsRepository;