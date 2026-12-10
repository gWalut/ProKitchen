// Локальная подготовка демонстрации: пользователь должен быть зарегистрирован заранее.
const sqlite3 = require('sqlite3');
const config = require('../src/config/config');
const email = process.argv[2];
if (!email || config.DB_TYPE !== 'sqlite') {
    console.error('Укажите email зарегистрированного пользователя и используйте SQLite.');
    process.exit(1);
}
const db = new sqlite3.Database(config.DB_PATH);
db.run('UPDATE users SET role = ? WHERE email = ?', ['admin', email], function (error) {
    if (error || this.changes !== 1) {
        console.error(error ? error.message : 'Пользователь не найден');
        process.exitCode = 1;
    } else console.log('Роль admin назначена. Войдите заново.');
    db.close();
});
