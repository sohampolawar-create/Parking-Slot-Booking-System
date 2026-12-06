const mysql=require('mysql2/promise');

async function main ()
{
const conn = awai MySQL.create,
host: 'localhost',
password:'*****',
database: 'college'
));
console.log('connected');

const[rows]=await conn.query("SELECT * FROM student");
console.log(rows);
await conn.end();
}
main();