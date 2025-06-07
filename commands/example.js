const { SlashCommandBuilder } = require("discord.js");
const example = require("../handlers/commands/example.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("example")
        .setDescription("example command"),
    async execute(interaction) {
        example(interaction)
    }
};