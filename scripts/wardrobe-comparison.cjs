// Render one print-size sheet per look. The two cameras use opposite yaw signs.
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const names=fs.readFileSync('scripts/wardrobe.sha256','utf8').trim().split('\n').map(line=>line.split(/\s+/)[1])
const dir='captures/tailor/'
const [before,after]=process.argv.slice(2)
if(!before||!after)throw Error('Pass the before and after view prefixes from wardrobe-portraits.cjs')
for(const [index,name] of names.entries()){
  const actor=Math.floor(index/5), slot=index%5
  if(process.argv[4]!==undefined && actor!==Number(process.argv[4]))continue
  const title=['Kevin','Helen','Filippe','Harry Pawter'][actor]+'   /   '+(7+slot)+'   '+name.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())
  const args=['-background','#392823','-fill','#fff2d7','-font','DejaVu-Serif-Bold','-pointsize','40','-gravity','center',
    '-size','1920x90','label:'+title,'+size','-pointsize','30','(']
  for(const label of ['Original Wardrobe','Before · 3.11.0','After · fitted'])
    args.push('-size','640x64','label:'+label,'+size')
  args.push('+append',')','-gravity','northwest')
  for(const [i,label] of ['Front','Left','Back','Right'].entries()){
    args.push('(','(',dir+name+'-'+((4-i)%4)+'.png','-resize','640x640',')')
    for(const version of [before,after]){
      const image='captures/wardrobe/'+version+actor+Math.floor(slot/3)+'.png'
      args.push('(',image,'-crop','640x640+'+(i*640)+'+'+(96+slot%3*700),'+repage',')')
    }
    args.push('+append','-pointsize','23','-fill','#664433','-annotate','+22+18',label,')')
  }
  execFileSync('convert',[...args,'-append',dir+name+'.png'])
}
