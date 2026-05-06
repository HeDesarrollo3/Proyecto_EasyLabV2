const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function addHours() {
    try {
        await sql.connect(config);
        console.log('Connected to DB');
        
        // Ejecutamos el ALTER TABLE, lo metemos en un try-catch en caso de que ya exista
        try {
            await sql.query(`ALTER TABLE mobile_units ADD hours NVARCHAR(100) NULL`);
            console.log('Column "hours" added successfully.');
        } catch(e) {
            console.log('Column might already exist or error: ', e.message);
        }
    } catch (err) {
        console.error('Connection error', err);
    } finally {
        sql.close();
    }
}

addHours();
