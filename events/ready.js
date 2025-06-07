require('./../handlers/functions/logger.js');
const { Events } = require("discord.js");
const { version } = require("../package.json");
const chalk = require("chalk");
const boxen = require("boxen");

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.clear()

        // Send startup message
        const rawContent = [
            "🛍️ " + chalk.bold.blue("Name") + chalk.hex("#A9A9A9")(" | ") + chalk.hex("#ffc760")("v" + version),

            chalk.hex("#A9A9A9")("A discord bot for ...\n"),
            chalk.hex("#A9A9A9")("Author: ") + chalk.blue("piratecaribou"),
            chalk.hex("#A9A9A9")("Built for: ") + chalk.blue("lifestealsmp.com\n"),
            chalk.hex("#A9A9A9")("https://github.com/piratecaribou/...")
        ]
        const message = rawContent.join('\n');
        const boxOptions = {padding: 1, margin: 1, borderStyle: 'round', borderColor: 'blue', textAlignment: 'center', backgroundColor: '#1E1E1E'};
        console.log(boxen(message, boxOptions));
    },
};