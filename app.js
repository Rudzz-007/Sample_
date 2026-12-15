import express from 'express'
import { randomUUID } from 'node:crypto'
import { items, weights, prices, times } from './catalog.js'

const priceList = new Map(items.flat().map(([name,,price]) => [name,price]))
items[1].forEach(([name],i) => weights.forEach((w,j) =>
  priceList.set(name+' · '+w,prices[i][j])))

export function upcoming() {
  const options = {timeZone:'Asia/Kolkata'}
  return Array.from({length:7},(_,i)=>{
    const day = new Date(Date.now()+(i+1)*86400000)
    return {
      date:day.toLocaleDateString('en-GB',{...options,day:'numeric',month:'short'}),
      year:day.toLocaleDateString('en-GB',{...options,year:'numeric'})
    }
  })
}

export async function createApp(db) {
  await db.query(`CREATE TABLE IF NOT EXISTS requests (
    id text PRIMARY KEY, kind text NOT NULL, contact text NOT NULL,
    details jsonb NOT NULL, created_at timestamptz DEFAULT now()
  )`)
  await db.query(`CREATE UNIQUE INDEX IF NOT EXISTS one_subscription
    ON requests (lower(contact)) WHERE kind='newsletter'`)
  await db.query(`CREATE TABLE IF NOT EXISTS tasting_slots (
    slot text PRIMARY KEY, seats integer NOT NULL CHECK(seats BETWEEN 1 AND 6)
  )`)
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({limit:'12kb'}))
  app.get('/healthz',async (_,res)=>{
    await db.query('SELECT 1')
    res.send('OK')
  })
  app.post('/api',async (req,res)=>{
    const {kind,details}=req.body||{}
    const contact=typeof req.body?.contact==='string'?req.body.contact.trim():''
    const invalid=()=>res.status(400).json({error:'Invalid submission'})
    if (!contact || contact.length>140 || !details) return invalid()
    const id=randomUUID()
    if (kind==='reservation') {
      const {date,year,time,guests}=details
      if(!upcoming().some(d=>d.date===date && d.year===year) || !times.includes(time)
        || !Number.isInteger(guests) || guests<1 || guests>6) return invalid()
      // Claim seats and create a booking atomically, even for simultaneous requests.
      const result=await db.query(`WITH claimed AS (
          INSERT INTO tasting_slots(slot,seats) VALUES ($1,$2)
          ON CONFLICT (slot) DO UPDATE SET seats=tasting_slots.seats+excluded.seats
          WHERE tasting_slots.seats+excluded.seats<=6 RETURNING slot
        ) INSERT INTO requests(id,kind,contact,details)
          SELECT $3,'reservation',$4,$5::jsonb FROM claimed RETURNING id`,
        [[year,date,time].join(' '),guests,id,contact,JSON.stringify({date,year,time,guests})])
      if(!result.rows.length) return res.status(409).json({error:'Fully booked'})
    } else if(kind==='order' || kind==='pickup') {
      // Older clients only offered pickup.
      const orderType=kind==='pickup'?'Take Away':details.orderType
      if(!['Dine In','Take Away'].includes(orderType)) return invalid()
      if(!Array.isArray(details.cart)||!details.cart.length||details.cart.length>50) return invalid()
      const cart=[]
      let total=0
      for(const entry of details.cart) {
        const {name,qty}=entry||{}
        const price=priceList.get(name)
        if(!price||!Number.isInteger(qty)||qty<1||qty>99) return invalid()
        total+=price*qty
        cart.push({name,qty,price})
      }
      if(total!==details.total) return invalid()
      await db.query("INSERT INTO requests(id,kind,contact,details) VALUES ($1,$2,$3,$4)",
        [id,kind,contact,JSON.stringify({cart,total,orderType})])
    } else if(kind==='newsletter') {
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return invalid()
      await db.query("INSERT INTO requests(id,kind,contact,details) VALUES ($1,'newsletter',$2,$3) ON CONFLICT DO NOTHING",
        [id,contact,'{"list":"roastery"}'])
    } else return invalid()
    res.json({id:id.slice(0,8).toUpperCase()})
  })
  app.use(express.static('dist'))
  app.use((err,req,res,next)=>{
    const status=err.status===400||err.status===413?err.status:500
    console.error('Request failed',status,err.code||err.name)
    res.status(status).json({error:'Request failed'})
  })
  return app
}
