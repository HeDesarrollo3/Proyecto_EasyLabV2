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

async function checkSP() {
    try {
        await sql.connect(config);
        const result = await sql.query(`EXEC sp_helptext 'SP_MOBILE_UNITS_UPSERT'`);
        console.log(result.recordset.map(r => r.Text).join(''));
    } catch (err) {
        console.error('Connection error', err);
    } finally {
        sql.close();
    }
}

checkSP();
