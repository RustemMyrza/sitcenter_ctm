const fs = require('fs');
const path = require('path');

const logDir = path.resolve('logs');
const logFilePath = path.join(logDir, 'appLog.log');

// Проверяем существование папки и создаем её при необходимости
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

function writeToLog(message) {
    const formattedMessage = typeof message === 'object' 
        ? JSON.stringify(message, null, 2) 
        : message;

    const logLine = `${new Date().toISOString()} - ${formattedMessage}\n`;

    fs.appendFile(logFilePath, logLine, 'utf8', (err) => {
        if (err) {
            console.error('Ошибка записи в лог:', err);
        } else {
            console.log('Сообщение успешно записано в лог');
        }
    });
}

module.exports = writeToLog;
