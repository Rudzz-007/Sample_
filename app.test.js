import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {PGlite} from '@electric-sql/pglite'
import {createApp,upcoming} from './app.js'

test('Aurelia storefront and PostgreSQL workflows',async t=>{
  const db=new PGlite()
  const app=await createApp(db)
  const server=app.listen(0,'127.0.0.1')
  t.after(async()=>{server.close();await db.close()})
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  const send=(kind,details,contact='Test')=>fetch(url+'/api',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({kind,contact,details})
  })
  await t.test('health, storefront and hero photo',async()=>{
    for(const path of ['/healthz','/','/hero.jpg'])assert.equal((await fetch(url+path)).status,200)
  })
  await t.test('two bags and tampered subtotal',async()=>{
    const cart=[{name:'Colombia Huila · 500g',qty:2}]
    assert.equal((await send('pickup',{cart,total:1})).status,400)
    assert.match((await (await send('pickup',{cart,total:2760})).json()).id,/^[A-F0-9]{8}$/)
  })
  await t.test('order type is required, validated and saved',async()=>{
    const order={cart:[{name:'House Espresso',qty:1}],total:160}
    for(const orderType of [undefined,'Delivery'])
      assert.equal((await send('order',{...order,orderType})).status,400)
    for(const orderType of ['Dine In','Take Away']){
      const response=await send('order',{...order,orderType})
      assert.equal(response.status,200)
      const {id}=await response.json()
      const {rows}=await db.query("SELECT details FROM requests WHERE kind='order' AND upper(left(id,8))=$1",[id])
      assert.equal(rows[0].details.orderType,orderType)
    }
  })
  await t.test('concurrent reservations respect six seats per slot',async()=>{
    const booking={...upcoming()[0],time:'9:00 am',guests:2}
    const results=await Promise.all(Array.from({length:4},()=>send('reservation',booking)))
    assert.deepEqual(results.map(r=>r.status).sort(),[200,200,200,409])
    assert.equal((await send('reservation',{...booking,time:'2:00 pm'})).status,200)
    assert.equal((await send('reservation',{...booking,guests:-1})).status,400)
  })
  await t.test('newsletter deduplicates and records persist',async()=>{
    for(const contact of ['TEST@example.org','test@example.org'])
      assert.equal((await send('newsletter',{},contact)).status,200)
    assert.equal((await db.query("SELECT * FROM requests")).rows.length,8)
  })
})
