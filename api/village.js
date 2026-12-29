const origins=['https://bloodstack.dev','https://www.bloodstack.dev','https://brightwick-hp.vercel.app']

export default async function relay(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const {role}=req.query
  if(req.method!=='POST' || !['kevin','helen'].includes(role) ||
     !origins.includes(req.headers.origin) || req.headers['content-type']!=='application/json')
    return res.status(403).json({})
  const host=process.env.VILLAGE_HOST
  if(!host?.startsWith('https://')) return res.status(503).json({})
  const headers={'content-type':'application/json'}
  const name='bw-'+role
  if(req.headers.authorization) headers.authorization=req.headers.authorization
  else if(req.cookies?.[name] && !req.body?.token) headers['x-village-ticket']=req.cookies[name]
  try {
    const upstream=await fetch(host+'/'+role,{method:'POST',headers,body:JSON.stringify(req.body),
      redirect:'error',signal:AbortSignal.timeout(6500)})
    const data=await upstream.json()
    const ticket=upstream.headers.get('x-village-ticket')
    if(upstream.ok && ticket){
      const path=req.headers.origin==='https://brightwick-hp.vercel.app'?'/api/village':'/brightwick/api/village'
      res.setHeader('Set-Cookie',name+'='+ticket+'; Path='+path+'; Max-Age=15552000; HttpOnly; Secure; SameSite=Strict')
    }
    return res.status(upstream.status).json(data)
  } catch {
    return res.status(502).json({})
  }
}
