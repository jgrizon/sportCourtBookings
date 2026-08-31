require('dotenv').config();

const pool = require('./db');
const { hashPassword } = require('./auth');

const seed = async () => {
    await pool.execute('DELETE FROM booking');
    await pool.execute('DELETE FROM court');
    await pool.execute('DELETE FROM facility');
    await pool.execute('DELETE FROM user');
    await pool.execute('ALTER TABLE user AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE facility AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE court AUTO_INCREMENT = 1');
    await pool.execute('ALTER TABLE booking AUTO_INCREMENT = 1');
    const [owner] = await pool.execute(
        `INSERT INTO user (first_name, last_name, email, phone, password_hash, role)
         VALUES (?, ?, ?, ?, ?, ?)`,
        ['Jure', 'Grizon', 'owner@sport.si', '040111222', hashPassword('owner123'), 'owner']
    );
    const [player] = await pool.execute(
        `INSERT INTO user (first_name, last_name, email, phone, password_hash, role)
         VALUES (?, ?, ?, ?, ?, ?)`,
        ['Ana', 'Novak', 'user@sport.si', '040333444', hashPassword('user123'), 'user']
    );
    const ownerId = owner.insertId;
    const playerId = player.insertId;

    const [koper] = await pool.execute(
        `INSERT INTO facility (owner_id, name, address, city, opening_time, closing_time)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ownerId, 'Sport Center Koper', 'Bonifika 1', 'Koper', '08:00:00', '22:00:00']
    );

    const [ljubljana] = await pool.execute(
        `INSERT INTO facility (owner_id, name, address, city, opening_time, closing_time)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ownerId, 'Bezigrad Sports Hall', 'Dunajska 128', 'Ljubljana', '07:00:00', '23:00:00']
    );

    const koperId = koper.insertId;
    const ljubljanaId = ljubljana.insertId;

    const [basketball] = await pool.execute(
        `INSERT INTO court (facility_id, name, sport, capacity, price_per_hour, is_indoor)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [koperId, 'Basketball court', 'Basketball', 10, 30.00, 1]
    );

    await pool.execute(
        `INSERT INTO court (facility_id, name, sport, capacity, price_per_hour, is_indoor)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [koperId, 'Tennis court', 'Tennis', 4, 20.00, 0]
    );

    await pool.execute(
        `INSERT INTO court (facility_id, name, sport, capacity, price_per_hour, is_indoor)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ljubljanaId, 'Main hall', 'Basketball', 12, 35.00, 1]
    );

    await pool.execute(
        `INSERT INTO court (facility_id, name, sport, capacity, price_per_hour, is_indoor)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ljubljanaId, 'Volleyball court', 'Volleyball', 12, 25.00, 1]
    );

    await pool.execute(
        `INSERT INTO booking (court_id, user_id, start_time, end_time, total_price, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [basketball.insertId, playerId, '2026-12-01 10:00:00', '2026-12-01 12:00:00', 60.00, 'confirmed']
    );
}

seed()
    .then(() => {
        console.log('Database seeded');
    })
    .catch((error) => {
        console.error('Seeding failed:', error);
    })
    .finally(() => {
        // The pool keeps connections open, so node would never exit on its own.
        pool.end();
    });