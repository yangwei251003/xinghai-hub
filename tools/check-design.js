// Run from this checkout without a network, before capturing the two boards.
const fs = require('node:fs'), path=require('node:path')
const root=path.resolve(__dirname,'..')
const required = [
 ['cover',750,1000,['星海科技','活动报名','通知交流','积分兑换','个人工作台','让每一次参与','都被看见']],
 ['icon',512,512,[]]
]
for (const [name,w,h,labels] of required) {
 const issues=[]
 const page=path.join(root,'design',name+'.html')
 const html=fs.existsSync(page)?fs.readFileSync(page,'utf8'):''
 console.log(name+'.html', w+' × '+h,labels.join(' / ')||'双星矢量图形，无文字')
 if(!html)issues.push('缺少画板')
 const rule=(html.match(name==='icon'?/\.tile\s*\{([^}]+)/:/\.cover\s*\{([^}]+)/)||[])[1]||''
 if(!rule.includes('width: '+w+'px')||!rule.includes('height: '+h+'px'))issues.push('画板尺寸不符')
 for(const label of labels)if(!html.includes(label))issues.push('缺少文案 '+label)
 if(name==='icon'&&(html.match(/<svg class="star/g)||[]).length!==2)issues.push('星形数量错误')
 if(name==='cover'){
  const file=path.join(root,'docs/preview.png')
  if(!html.includes('src="../docs/preview.png"')||!fs.existsSync(file))issues.push('缺少预览图 docs/preview.png')
  else{
   const b=fs.readFileSync(file)
   if(b.length<33||b.toString('hex',0,8)!=='89504e470d0a1a0a'||!b.includes('IEND'))issues.push('PNG 头或结束标记损坏')
   else console.log('docs/preview.png',b.readUInt32BE(16)+' × '+b.readUInt32BE(20))
  }
 }
 console.log(issues.length?issues.join('；'):'通过')
 if(issues.length)process.exitCode=1
}
