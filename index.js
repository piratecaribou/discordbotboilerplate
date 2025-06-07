require('./handlers/functions/logger.js');
const fse = require('fs-extra')
const fs = require('node:fs')
const YAML = require('yaml')
const path = require("node:path");
const { Client, Collection, GatewayIntentBits } = require("discord.js");
const boxen = require("boxen");
const chalk = require("chalk");

async function startUP() {
// Config
    if (await fse.pathExists("./config.yaml") === false) {
        let message = chalk.yellowBright.bold(`[CONFIG NOT FOUND] `) + chalk.yellowBright(`Generating config.yaml`)
        let boxOptions = {
            padding: {top: 0, right: 1, bottom: 0, left: 1},
            margin: {top: 0, right: 3, bottom: 0, left: 3},
            borderStyle: 'round',
            borderColor: 'yellow',
            textAlignment: 'center',
            backgroundColor: '#1E1E1E'
        };
        console.clear()
        await console.log(boxen(message, boxOptions));
        await fs.writeFileSync("./config.yaml", '# Discord Bot Token & Application Client ID\n' +
            'token: "Discord Bot Token Here"\n' +
            'clientId: "Client ID Here"\n' +
            '\n' +
            '# Database Info\n' +
            'databaseHost: "Database Host"\n' +
            'databaseName: "Name Of Database"\n' +
            'databaseUsername: "Database Username"\n' +
            'databasePassword: "Database Password"',
            'utf8')
        message = chalk.greenBright.bold(`[GENERATED] `) + chalk.greenBright("Generated config.yaml, make sure to configure before next start!")
        boxOptions = {
            padding: {top: 0, right: 1, bottom: 0, left: 1},
            margin: {top: 0, right: 3, bottom: 0, left: 3},
            borderStyle: 'round',
            borderColor: '#4cbe15',
            textAlignment: 'center',
            backgroundColor: '#1E1E1E'
        };
        await console.log(boxen(message, boxOptions))
        process.exit();
    } else {
        const file = fs.readFileSync('./config.yaml', 'utf8')
        const config = YAML.parseDocument(file)
        if (config.get('token') === "Discord Bot Token Here" || config.get('clientId') === "Client ID Here" || config.get('databaseHost') === "Database Host" || config.get('databaseName') === "Name Of Database" || config.get('databaseUsername') === "Database Username" || config.get('databasePassword') === "Database Password") {
            let message = chalk.redBright.bold(`[ERROR] `) + chalk.redBright(`Default values found in config.yaml, please change them before next start!`)
            let boxOptions = {
                padding: {top: 0, right: 1, bottom: 0, left: 1},
                margin: {top: 0, right: 3, bottom: 0, left: 3},
                borderStyle: 'round',
                borderColor: 'red',
                textAlignment: 'center',
                backgroundColor: '#1E1E1E'
            };
            console.clear()
            await console.log(boxen(message, boxOptions))
            process.exit();
        }
    }

    // Setup
    const file = fs.readFileSync('./config.yaml', 'utf8')
    const config = await YAML.parseDocument(file)
    if (await fse.pathExists("./config.yaml") === true) {
        const fileSetup = fs.readFileSync('./handlers/setup/setup.yaml', 'utf8')
        const configSetup = YAML.parseDocument(fileSetup);
        if (configSetup.get('runSetup') === true) {
            if (configSetup.get('sqlSetup') === true) {
                await require("./handlers/setup/sqlSetup.js")
            }
            if (configSetup.get('fileSetup') === true) {
                await require("./handlers/setup/fileSetup.js")
            }
            configSetup.set('runSetup', false);
            await fs.writeFileSync('./handlers/setup/setup.yaml', String(configSetup), 'utf8');
        }
    }

    const client = await new Client({intents: [GatewayIntentBits.Guilds]});

    client.commands = new Collection();
    const foldersPath = path.join(__dirname, "commands");
    const commandFolders = fs.readdirSync(foldersPath);

    for (const folder of commandFolders) {
        const commandsPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));
        for (const file of commandFiles) {
            const filePath = path.join(commandsPath, file);
            const command = await require(filePath);
            if ("data" in command && "execute" in command) {
                await client.commands.set(command.data.name, command);
            } else {
                console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
            }
        }
    }

    const eventsPath = path.join(__dirname, "events");
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith(".js"));

    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        const event = await require(filePath);
        if (event.once) {
            await client.once(event.name, (...args) => event.execute(...args));
        } else {
            await client.on(event.name, (...args) => event.execute(...args));
        }
    }

    await client.login(config.get('token'));

    // Registers Slash Commands
    require("./deploy-commands");
}
startUP();