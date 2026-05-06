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

async function checkConstraints() {
    try {
        await sql.connect(config);
        
        console.log('--- Constraints ---');
        const constraints = await sql.query(`
            SELECT 
                OBJECT_NAME(parent_object_id) AS TableName,
                name AS ConstraintName,
                type_desc AS ConstraintType
            FROM sys.objects
            WHERE parent_object_id = OBJECT_ID('mobile_units')
        `);
        console.table(constraints.recordset);

        console.log('--- Unique Indexes/Keys ---');
        const keys = await sql.query(`
            SELECT 
                i.name AS IndexName,
                c.name AS ColumnName,
                i.is_unique,
                i.type_desc
            FROM sys.indexes i
            INNER JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
            INNER JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
            WHERE i.object_id = OBJECT_ID('mobile_units')
        `);
        console.table(keys.recordset);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        sql.close();
    }
}

checkConstraints();
