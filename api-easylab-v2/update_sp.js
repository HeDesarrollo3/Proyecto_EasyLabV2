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

const spQuery = `
ALTER   PROCEDURE [dbo].[SP_MOBILE_UNITS_UPSERT]
    @Id INT = NULL,
    @Name NVARCHAR(100) = NULL,
    @Plate NVARCHAR(20) = NULL,
    @IsActive BIT = NULL,
    @GpsId NVARCHAR(50) = NULL,
    @Latitude FLOAT = NULL,
    @Longitude FLOAT = NULL,
    @LastAddress NVARCHAR(255) = NULL,
    @Hours NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @Id IS NULL OR @Id = 0
    BEGIN
        INSERT INTO [mobile_units] (name, plate, isActive, gps_id, latitude, longitude, last_address, hours, last_update)
        VALUES (@Name, @Plate, ISNULL(@IsActive, 1), @GpsId, @Latitude, @Longitude, @LastAddress, @Hours, GETDATE());
        SELECT SCOPE_IDENTITY() AS id;
    END
    ELSE
    BEGIN
        UPDATE [mobile_units]
        SET name = ISNULL(@Name, name),
            plate = ISNULL(@Plate, plate),
            isActive = ISNULL(@IsActive, isActive),
            gps_id = ISNULL(@GpsId, gps_id),
            latitude = ISNULL(@Latitude, latitude),
            longitude = ISNULL(@Longitude, longitude),
            last_address = ISNULL(@LastAddress, last_address),
            hours = ISNULL(@Hours, hours),
            last_update = GETDATE()
        WHERE id = @Id;
        SELECT @Id AS id;
    END
END
`;

async function updateSP() {
    try {
        await sql.connect(config);
        await sql.query(spQuery);
        console.log('SP updated successfully.');
    } catch (err) {
        console.error('Error updating SP', err);
    } finally {
        sql.close();
    }
}

updateSP();
