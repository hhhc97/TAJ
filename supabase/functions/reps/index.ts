import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Content-Type': 'application/json' }
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: H })
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return out({})
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: me } = await db.auth.getUser((req.headers.get('Authorization') || '').replace('Bearer ', ''))
    const { data: p } = await db.from('profiles').select('role').eq('id', me.user?.id || '00000000-0000-0000-0000-000000000000').maybeSingle()
    if (p?.role !== 'admin') return out({ message: 'للمدير فقط' }, 403)
    const { op, rid, name, phone, code } = await req.json()
    if (!/^\d+$/.test(rid)) return out({ message: 'رقم غير صالح' }, 400)
    const email = `rep${rid}@ts.app`
    const { data: l, error: le } = await db.auth.admin.listUsers({ perPage: 1000 })
    if (le) throw le
    let u = l.users.find((x) => x.email === email)
    if (op === 'delete') {
      const must = (r: { error: unknown }) => { if (r.error) throw r.error }
      if (u) must(await db.from('orders').delete().eq('rep', u.id))
      must(await db.from('customers').delete().eq('rep', email))
      must(await db.from('rep_info').delete().eq('email', email))
      if (u) must(await db.auth.admin.deleteUser(u.id))
      return out({ ok: 1 })
    }
    if (op === 'save') {
      const key = (v: string) => String(v || '').trim().replace(/\s+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase()
      const { data: names, error } = await db.from('rep_info').select('email,n')
      if (error) throw error
      if (names.some((x) => x.email !== email && key(x.n) === key(name))) return out({ message: 'هذا الاسم مستعمل' }, 409)
    }
    const attrs: Record<string, unknown> = { ban_duration: op === 'stop' ? '876000h' : 'none' }
    if (op === 'save') attrs.password = code + '|ts-app'
    if (u) { const { error } = await db.auth.admin.updateUserById(u.id, attrs); if (error) throw error }
    else {
      if (op !== 'save') return out({ message: 'لا يوجد حساب لهذا المندوب' }, 404)
      const { data, error } = await db.auth.admin.createUser({ email, password: code + '|ts-app', email_confirm: true })
      if (error) throw error
      u = data.user
    }
    const r = op === 'stop' ? await db.from('profiles').delete().eq('id', u!.id)
      : await db.from('profiles').upsert({ id: u!.id, role: 'rep', name: name || 'مندوب ' + rid })
    if (r.error) throw r.error
    if (op === 'save') {
      const { error } = await db.from('rep_info').upsert({ email, n: name, p: phone || null })
      if (error) throw error
    }
    return out({ ok: 1 })
  } catch (e) { return out({ message: (e as Error).message }, 500) }
})
