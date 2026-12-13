import pg from 'pg'
import { createApp } from './app.js'

const url=process.env.DATABASE_URL
if(!url && (process.env.RENDER || process.env.NODE_ENV==='production')){
  throw new Error('Set DATABASE_URL to a PostgreSQL connection string before deploying.')
}
const db=url ? new pg.Pool({connectionString:url,max:5,connectionTimeoutMillis:10000})
  : new (await import('@electric-sql/pglite')).PGlite('./local-data')
if(url) db.on('error',err=>console.error('Database connection failed',err.code))
const app=await createApp(db)
const port=Number(process.env.PORT||3000)
const server=app.listen(port,'0.0.0.0',()=>console.log('Aurelia listening on port '+port))
process.once('SIGTERM',()=>server.close(()=>url?db.end():db.close()))
