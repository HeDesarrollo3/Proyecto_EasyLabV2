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

async function dropUniqueConstraint() {
    try {
        await sql.connect(config);
        console.log('Connected to DB');
        
        // El nombre de la restricción según el log anterior es 'UQ__mobile_u__9CE14CC4032D04E3'
        await sql.query(`ALTER TABLE mobile_units DROP CONSTRAINT UQ__mobile_u__9CE14CC4032D04E3`);
        console.log('Unique constraint on gps_id dropped successfully.');
        
    } catch (err) {
        console.error('Error dropping constraint:', err.message);
    } finally {
        sql.close();
    }
}

dropUniqueConstraint();
