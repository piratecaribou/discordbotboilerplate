const log4js = require('log4js');
let stripAnsi;

(async () => {
    const module = await import('strip-ansi');
    stripAnsi = module.default;

    // Formatting
    function formatLogData(data) {
        return data.map(item => {
            if (item instanceof Error) {
                const base = item.stack || item.toString();
                const extras = Object.entries(item)
                    .map(([key, val]) => `  ${key}: ${JSON.stringify(val)}`)
                    .join('\n');
                return extras ? `${base}\n${extras}` : base;
            }
            if (typeof item === 'object') {
                try {
                    return JSON.stringify(item, null, 2);
                } catch {
                    return '[Circular]';
                }
            }
            return item;
        }).join(' ');
    }

    // Formating for files
    log4js.addLayout('clean', () => {
        return (logEvent) => {
            const formatted = formatLogData(logEvent.data);
            const stripped = stripAnsi(formatted);
            return `[${logEvent.startTime.toISOString()}] ${stripped}`;
        };
    });

    // Formatting for console
    log4js.addLayout('raw', () => {
        return (logEvent) => {
            return formatLogData(logEvent.data);
        };
    });

    // Config
    log4js.configure({
        appenders: {
            console: {
                type: 'console',
                layout: { type: 'raw' }
            },
            file: {
                type: 'file',
                filename: 'logs/console.log',
                layout: { type: 'clean' }
            }
        },
        categories: {
            default: { appenders: ['console', 'file'], level: 'info' }
        }
    });

    const logger = log4js.getLogger();

    // Redirection
    console.log = logger.info.bind(logger);
    console.error = logger.error.bind(logger);
    console.warn = logger.warn.bind(logger);
})();

module.exports = log4js.getLogger();
