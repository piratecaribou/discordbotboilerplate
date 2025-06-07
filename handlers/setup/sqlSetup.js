require('../../handlers/functions/logger.js');
const mysql = require('mysql2/promise');
const YAML = require('yaml')
const fs = require('fs')

async function createDB() {
    try {
        // Read config.yaml
        let file = fs.readFileSync('./config.yaml', 'utf8')
        let config = YAML.parseDocument(file);
        // Connect to mysql database
        const pool = await mysql.createPool({
            host: config.get('databaseHost'),
            user: config.get('databaseUsername'),
            database: config.get('databaseName'),
            password: config.get('databasePassword'),
            waitForConnections: true,
            connectionLimit: 20,
            queueLimit: 0,
            enableKeepAlive: true,
            keepAliveInitialDelay: 10000,
        });
        await pool.query("CREATE TABLE IF NOT EXISTS Example")
        await pool.end()

        // Update config file
        file = fs.readFileSync('./handlers/setup/setup.yaml', 'utf8')
        config = YAML.parseDocument(file);
        config.set('sqlSetup', false);
        await fs.writeFileSync('./handlers/setup/setup.yaml', String(config), 'utf8');
    } catch (e) {
        console.error(e);
    }
}
createDB()