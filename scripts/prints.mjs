import fs from 'node:fs'
let seed=3127
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const {sin,cos,exp,PI}=Math, tau=PI*2
function curve(points,w=.75,a=.75,c='#292721'){
 return '<path d="M'+points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"/>'
}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const save=(name,w,h,art)=>fs.writeFileSync('public/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+art+'</svg>')
let art='<defs><linearGradient id="fog"><stop stop-color="white" stop-opacity="0"/><stop offset=".2" stop-color="white"/><stop offset=".82" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="m"><rect width="680" height="400" fill="url(#fog)"/></mask></defs><g mask="url(#m)"><circle cx="430" cy="116" r="58" fill="#d4653d"/>'
for(let j=0;j<950;j++){
 const x=rand()*650,y=rand()*309
 if((x-430)**2+(y-116)**2<58**2)art+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r=".85" fill="#fff" opacity=".35"/>'
 else if(y>80)art+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r=".55" opacity=".25"/>'
}
for(let j=0;j<115;j++){
 const t=j/114
 art+=curve(seq(171,i=>{
 const x=i*4
 const y=250+86*t-125*exp(-(((x-267-220*t)/(96+14*sin(5*t)))**2))*(1-t*.57)-72*exp(-(((x-588+380*t)/102)**2))*(1-t*.47)+13*sin(x/49+t*6)+6*sin(x/29-t*9)+3*cos(x/16+t*3)
 return [x,y]}),j%5===0?1.05:.77,(.48+.44*t)*(1-Math.pow(t,10)))
}
for(let i=0;i<4;i++){
 const x=127+i*29,y=113-i*11+rand()*18
 art+=curve([[x-8,y-3],[x-3,y-2],[x,y+1],[x+4,y-3],[x+10,y-5]],1.5,1)
}
save('terrain',680,371,art+'</g>')
for(let k=0;k<4;k++){
 let s=''
 for(let j=0;j<34;j++){
 const t=j/34
 s+=curve(seq(105,i=>{
 const a=i/104*tau
 if(k===0)return [88+56*cos(a)*cos(t*2.7)-23*sin(a)*sin(t*2.7),64+56*cos(a)*sin(t*2.7)+23*sin(a)*cos(t*2.7)]
 if(k===1)return [88+57*cos(a)+11*cos(a*3+t*tau),64+30*sin(a*2+t*2)+13*sin(a)]
 if(k===2)return [88+50*cos(a)+21*cos(3*a+t*3),64+39*sin(a)+12*sin(3*a+t*3)]
 return [88+50*cos(a)*sin(t*PI)+23*cos(t*PI),64+27*sin(a)+25*cos(t*PI)]
 }),.72,.85)
 }
 save('figure'+k,176,128,s)
}
