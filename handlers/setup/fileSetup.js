require('../../handlers/functions/logger.js');
const YAML = require('yaml')
const fs = require('fs')

async function createLogs() {
        // Create directories
    try {
        await fs.mkdirSync('./logs')
    } catch (e) {
        console.error(e);
    }

        // Create logs files
    try {
        await fs.createWriteStream('./logs/main.log')
    } catch (e) {
        console.error(e);
    }
    // Update setup file
    try {
        const file = fs.readFileSync('./handlers/setup/setup.yaml', 'utf8')
        const config = YAML.parseDocument(file);
        config.set('fileSetup', false);
        fs.writeFileSync('./handlers/setup/setup.yaml', String(config), 'utf8');
    } catch (e) {
        console.error(e);
    }
}
createLogs()