// The original observation checks still decide which tiger is which.
// Pause focus while the hunter puts down the rifle to see beyond it.
module.exports=function lake(file,s,swap){
 if(file==='storywatch.js'){
   const key="  function key(s,t,m,code){\n    if(code==='Escape'){t.close();return}\n    if(['KeyE','Enter','Space'].includes(code)){";
   s=swap(s,key,key.replace("if(code==='Escape')","if(s.northBank?.key(m,code))return;\n    if(code==='Escape')"));
   s=swap(s,'    if(m.canyonAt!==undefined&&!m.step){','    if(s.northBank?.tick(m,dt))return;\n    if(m.canyonAt!==undefined&&!m.step){');
   s=swap(s,'    if(y<96||y>426||m.step===2)return;','    if(s.northBank?.inLine(m)||y<96||y>426||m.step===2)return;');
   s=swap(s,"    if(b?.i===5){t.close();return}","    if(s.northBank?.press(m,b))return;\n    if(b?.i===5){t.close();return}");
 }
 if(file==='story.js'){
   s=swap(s,"if(node.id==='pack'&&modal?.heardTheCub)","if(node.id==='north'&&modal?.line?.noticed)s.northBank?.commit(q,modal);\n      if(node.id==='pack'&&modal?.heardTheCub)");
 }
 if(file==='audio.js'){
   s=swap(s,"case 'canyonCall':{",[
     "case 'lakeBeat':{",
     "  tone(out,t,.186,82,42,.079,'sine',.019);",
     "  tone(out,t+.178,.157,71,39,.047,'sine',.016);",
     "  rustle(out,t,.171,135,108,.067,.026);break",
     "}",
     "case 'lakeOut':{",
     "  rustle(out,t,.929,773,645,.048,.196);",
     "  rustle(out,t+.039,.819,248,329,.063,.125);break",
     "}",
     "case 'lakeOar':{",
     "  rustle(out,t,.619,413,526,.092,.087);",
     "  rustle(out,t+.06,.651,1190,936,.049,.025);",
     "  for(let i=0;i<11;i++){",
     "    const a=t+.062*i+.018*Math.sin(5*i),h=361+167*Math.sin(i*41);",
     "    tone(out,a,.081,h,h*1.67,.015*(1-.055*i),'sine',.007)",
     "  }",
     "  rustle(out,t+.438,.516,2186,2157,.039,.093);break",
     "}",
     "case 'lakePin':{",
     "  rustle(out,t,.16,576,553,.047,.019);",
     "  tone(out,t,.181,252,191,.049,'triangle',.004);",
     "  tone(out,t+.053,.225,294,208,.018,'sine',.003);break",
     "}",
     "case 'lakeTin':{",
     "  rustle(out,t,.133,1679,1112,.028,.003);",
     "  for(const [f,k]of [[779,.019],[1366,.009],[2268,.004]])tone(out,t,.24,f,f*.989,k,'sine',.002);break",
     "}",
     "case 'canyonCall':{"].join('\n'))
 }
 return s
}
