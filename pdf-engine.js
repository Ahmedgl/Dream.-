/* DREAM HOUSE — clear corporate PDF renderer */
(function(){
  'use strict';
  const A4W=1654,A4H=2339,M=72;
  const C={primary:'#183D35',secondary:'#B59A68',accent:'#7B263A',navy:'#183D35',slate:'#F5F4EF',plum:'#EEF1EC',border:'#E3E6E0',graphite:'#26332F',muted:'#75817B',blue:'#8FA99B',violet:'#A7B8AD',coral:'#7B263A',amber:'#B59A68',soft:'#F1F3EF',softV:'#F1F3EF',softB:'#EEF1EC',softN:'#F5F2EA',white:'#FFFFFF',ink:'#26332F'};
  const money=n=>new Intl.NumberFormat('ar-EG').format(Number(n||0))+' ج.م';
  const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
  const has=v=>{const s=clean(v);return s!==''&&s!=='—'&&s!=='undefined'&&s!=='null'};
  const hasNonZero=v=>has(v)&&!/^0(?:\.0+)?$/.test(clean(v));
  function roundRect(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function wrap(ctx,text,maxWidth,font){text=clean(text);if(!text)return [''];ctx.font=font;const words=text.split(' '),lines=[];let line='';for(const word of words){const t=line?line+' '+word:word;if(ctx.measureText(t).width<=maxWidth)line=t;else{if(line)lines.push(line);line=word}}if(line)lines.push(line);return lines.length?lines:[''];}
  function rtl(ctx,text,x,y,w,size,color,weight='500',maxLines=2){ctx.font=`${weight} ${size}px Cairo, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='rtl';ctx.textAlign='right';ctx.textBaseline='top';const lines=wrap(ctx,text,w,ctx.font).slice(0,maxLines);const lh=Math.round(size*1.45);lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lh));return lines.length*lh;}
  function ltr(ctx,text,x,y,size,color,weight='500'){ctx.font=`${weight} ${size}px Inter, Arial, sans-serif`;ctx.fillStyle=color;ctx.direction='ltr';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(clean(text),x,y);}
  function groupOf(x){if(x?.category==='أراضي'||String(x?.type||'').includes('أرض')||x?.type==='أسهم')return 'أراضي';if(['شقة','فيلا'].includes(x?.type))return 'شقق';if(['عمارة','برج','بيت','بيت مشاركة'].includes(x?.type))return 'عمارات';return 'أخرى';}
  function derived(x){
    const d=clean(x?.desc),o={...x};
    const first=re=>{const m=d.match(re);return m?clean(m[1]):''};
    if(!has(o.elevator))o.elevator=/أسانسير\s*(?:شغال|موجود|يوجد)/i.test(d)?'يوجد':/بدون أسانسير|لا يوجد أسانسير/i.test(d)?'لا يوجد':'';
    if(!has(o.buildingElevator))o.buildingElevator=/أسانسير\s*(?:شغال|موجود|يوجد)/i.test(d)?'يوجد':'';
    if(!hasNonZero(o.rooms)){const m=d.match(/(\d+)\s*(?:غرف|غرفة|غرف نوم)/);if(m)o.rooms=m[1]}
    if(!hasNonZero(o.baths)){const m=d.match(/(\d+)\s*(?:حمام|حمامات)/);if(m)o.baths=m[1]}
    if(!has(o.reception)){const m=d.match(/ريسبشن\s*([^،|.]+)/);if(m)o.reception=clean(m[1])}
    if(!has(o.kitchen)&&/مطبخ/i.test(d))o.kitchen=first(/(مطبخ[^،|.]*)/i)||'مذكور في التفاصيل';
    if(!has(o.floor)&&/الدور/i.test(d))o.floor=first(/الدور\s*([^،|.]+)/i);
    if(!has(o.building)&&/برج|عمارة/i.test(d))o.building=first(/((?:برج|عمارة)\s*[^،|.]*)/i);
    if(!has(o.floors)){const m=d.match(/(\d+(?:\s*\+\s*\d+)?\s*(?:أدوار|ادوار|دور))/i);if(m)o.floors=clean(m[1])}
    if(!has(o.shops)){const m=d.match(/(\d+)\s*محلات?/i);if(m)o.shops=m[1]}
    if(!has(o.meters)&&/عدادات?/i.test(d))o.meters=first(/(كامل\s+العدادات|بكامل\s+العدادات|عدادات?[^،|.]*)/i)||'مذكورة في التفاصيل';
    if(!has(o.buildingLicense))o.buildingLicense=first(/(مرخص(?:ة|ه)?[^|]*)/i);
    if(!has(o.license))o.license=first(/(مرخص(?:ة|ه)?[^|]*)/i);
    if(!has(o.buildingFacade))o.buildingFacade=first(/(واجه[هة][^|]*)/i);
    if(!has(o.facade))o.facade=first(/(واجه[هة][^|]*)/i);
    if(!has(o.buildingCorner)&&/ناصي[هة]/i.test(d))o.buildingCorner='نعم';
    if(!has(o.corner)&&/ناصي[هة]/i.test(d))o.corner='نعم';
    if(!has(o.roof)&&/روف/i.test(d))o.roof='يوجد روف / ملحق';
    if(!has(o.finish)&&/سوبر لوكس|ألترا|تشطيب/i.test(d))o.finish=first(/((?:ألترا\s+)?(?:سوبر لوكس|تشطيب)[^،|.]*)/i)||'مذكور في التفاصيل';
    return o;
  }
  const labelMap={area:'المنطقة',purpose:'الغرض',status:'الحالة',owner:'المالك',phone:'الهاتف',floor:'الدور',building:'البرج / العمارة',elevator:'الأسانسير',rooms:'الغرف',baths:'الحمامات',kitchen:'المطبخ',reception:'تقسيمة الريسبشن',finish:'التشطيب',apartmentLegal:'الرخصة / القانونية',floors:'عدد الأدوار',buildingElevator:'الأسانسير',shops:'عدد المحلات',meters:'العدادات',buildingLicense:'الرخصة / الترخيص',buildingLegal:'الصلاحية / القانونية',buildingFacade:'الواجهة',buildingCorner:'ناصية',roof:'الروف / الملحق',license:'الرخصة / الترخيص',legal:'الصلاحية / القانونية',facade:'الواجهة',corner:'ناصية',landUse:'نوع الأرض',landLocation:'موقع الأرض'};
  const ignored=new Set(['id','category','source','created_at','updated_at','createdBy','price','size','priceText','sizeText','title','type','desc','image_url','images']);
  function fields(x){
    x=derived(x);const g=groupOf(x),out=[];
    const push=(k,v,label=labelMap[k])=>{if(has(v))out.push([label||k,String(v)]);};
    push('area',x.area);push('purpose',x.purpose);push('status',x.status);push('owner',x.owner);push('phone',x.phone);
    if(g==='أراضي'){push('license',x.license);push('legal',x.legal);push('facade',x.facade);push('corner',x.corner);push('landUse',x.landUse);push('landLocation',x.landLocation);}
    else if(g==='شقق'){push('floor',x.floor);push('building',x.building);push('elevator',x.elevator);if(hasNonZero(x.rooms))push('rooms',`${x.rooms} غرف`);if(hasNonZero(x.baths))push('baths',`${x.baths} حمام`);push('kitchen',x.kitchen);push('reception',x.reception);push('finish',x.finish);push('apartmentLegal',x.apartmentLegal);}
    else if(g==='عمارات'){push('floors',x.floors||x.floor);push('buildingElevator',x.buildingElevator);push('shops',x.shops);push('meters',x.meters);push('buildingLicense',x.buildingLicense);push('buildingLegal',x.buildingLegal);push('buildingFacade',x.buildingFacade);push('buildingCorner',x.buildingCorner);push('roof',x.roof);}
    for(const [k,v] of Object.entries(x)){if(ignored.has(k)||k in labelMap||!has(v)||typeof v==='object')continue;push(k,v,k)}
    return out;
  }
  const palette={أراضي:{accent:'#B59A68',soft:'#F5F2EA',badge:'أرض'},شقق:{accent:'#183D35',soft:'#EEF1EC',badge:'شقة'},عمارات:{accent:'#496B5E',soft:'#EEF1EC',badge:'عمارة'},أخرى:{accent:'#7B263A',soft:'#F5EEF0',badge:'عقار'}};
  function drawField(ctx,f,x,y,w,h){
    ctx.fillStyle='#FFFCF5';roundRect(ctx,x,y,w,h,10);ctx.fill();
    ctx.strokeStyle='#E8D7B8';ctx.lineWidth=1;roundRect(ctx,x,y,w,h,10);ctx.stroke();
    ctx.fillStyle='#C99A45';ctx.fillRect(x+w-4,y+7,3,h-14);
    rtl(ctx,f[0],x+w-14,y+6,w-28,10,'#8C795C','600',1);
    rtl(ctx,f[1],x+w-14,y+22,w-28,13,'#202725','700',2);
  }
  function drawCard(ctx,raw,x,y,w,h,idx){
    const v=derived(raw),g=groupOf(v),pal=palette[g]||palette.أخرى;
    const teal='#073B3B',teal2='#0B5050',gold='#C99A45',gold2='#F2D28B',ink='#202725',muted='#77766F',ivory='#F7F0E4',line='#E8D7B8';
    ctx.save();
    // Deep teal listing card with a champagne-gold double frame.
    ctx.shadowColor='rgba(7,40,40,.22)';ctx.shadowBlur=18;ctx.shadowOffsetY=7;
    ctx.fillStyle=ivory;roundRect(ctx,x,y,w,h,25);ctx.fill();ctx.shadowColor='transparent';
    ctx.strokeStyle=gold;ctx.lineWidth=5;roundRect(ctx,x,y,w,h,25);ctx.stroke();
    ctx.strokeStyle='#FFF7E7';ctx.lineWidth=2;roundRect(ctx,x+7,y+7,w-14,h-14,20);ctx.stroke();
    // Header band.
    ctx.save();roundRect(ctx,x+3,y+3,w-6,86,22);ctx.clip();
    const hg=ctx.createLinearGradient(x,y,x+w,y+86);hg.addColorStop(0,teal);hg.addColorStop(.55,teal2);hg.addColorStop(1,'#031F25');ctx.fillStyle=hg;ctx.fillRect(x,y,w,90);ctx.restore();
    rtl(ctx,v.title||v.type||'عقار',x+w-25,y+17,w-220,25,'#FFFFFF','800',1);
    rtl(ctx,`#${v.id||idx+1}`,x+w-25,y+52,130,11,'#E7D2A5','700',1);
    const area=clean(v.area||v.location||'');
    const pillW=Math.min(205,Math.max(92,area.length*12+34));
    ctx.fillStyle='rgba(255,255,255,.13)';roundRect(ctx,x+18,y+23,pillW,39,19);ctx.fill();
    ctx.font='700 13px Cairo, Arial';ctx.fillStyle='#FFF8E8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.fillText(area||'عقار مميز',x+18+pillW/2,y+42,pillW-16);
    // Price panel with warm gold gradient.
    const py=y+91,pg=ctx.createLinearGradient(x,py,x+w,py+94);pg.addColorStop(0,'#F8E8C7');pg.addColorStop(.45,'#D5A64E');pg.addColorStop(1,'#F7E4B8');
    ctx.fillStyle=pg;roundRect(ctx,x+16,py,w-32,94,17);ctx.fill();ctx.strokeStyle='#B9822E';ctx.lineWidth=2;roundRect(ctx,x+16,py,w-32,94,17);ctx.stroke();
    rtl(ctx,v.priceText||money(v.price),x+w-31,py+16,w-64,27,'#102F2D','800',1);
    const unit=has(v.size)&&Number(v.size)>0?`${new Intl.NumberFormat('ar-EG').format(Number(v.price||0)/Number(v.size))} جنيه/م²`:'';
    if(unit)rtl(ctx,unit,x+w-32,py+58,w-66,12,'#66502D','700',1);
    if(has(v.status))rtl(ctx,v.status,x+31,py+61,w*.36,12,'#554B3C','600',1);
    let yy=y+202;
    const address=has(v.address)?v.address:(has(v.location)?v.location:'');
    if(has(address)){
      ctx.fillStyle='#FFFCF5';roundRect(ctx,x+17,yy,w-34,43,10);ctx.fill();ctx.strokeStyle='#E9DCC6';ctx.lineWidth=1;roundRect(ctx,x+17,yy,w-34,43,10);ctx.stroke();
      rtl(ctx,`العنوان: ${address}`,x+w-29,yy+10,w-58,13,'#273C37','700',2);yy+=53;
    }
    // Structured facts in a clean two-column layout.
    const facts=[];
    if(has(v.floor))facts.push(['الدور',v.floor]);
    if(has(v.size))facts.push(['المساحة',`${v.size} م²`]);
    if(hasNonZero(v.rooms))facts.push(['الغرف',v.rooms]);
    if(hasNonZero(v.baths))facts.push(['الحمامات',v.baths]);
    const excluded=new Set(['المنطقة','الحالة','المالك','الهاتف','الدور','الغرف','الحمامات','المساحة','العنوان']);
    fields(v).forEach(f=>{if(!excluded.has(f[0])&&!facts.some(z=>z[0]===f[0]))facts.push(f)});
    if(has(v.owner))facts.push(['المالك',v.owner]);
    if(has(v.phone))facts.push(['الهاتف',v.phone]);
    const visible=facts.slice(0,8),rowH=43,colGap=12,colW=(w-54)/2;
    visible.forEach((f,j)=>{
      const row=Math.floor(j/2),col=j%2,fx=x+18+col*(colW+colGap),fy=yy+row*rowH;
      ctx.fillStyle='#FFFDF8';roundRect(ctx,fx,fy,colW,rowH-5,9);ctx.fill();
      ctx.fillStyle=gold;ctx.fillRect(fx+colW-4,fy+7,3,rowH-19);
      rtl(ctx,f[0],fx+colW-13,fy+5,colW-26,10,'#8C795C','600',1);
      rtl(ctx,f[1],fx+colW-13,fy+19,colW-26,13,ink,'700',1);
    });
    yy+=Math.ceil(visible.length/2)*rowH+7;
    // Attribute chips.
    const chips=[];
    if(has(v.finish))chips.push(v.finish);
    if(has(v.license||v.apartmentLegal||v.buildingLicense))chips.push(v.license||v.apartmentLegal||v.buildingLicense);
    if(has(v.elevator||v.buildingElevator))chips.push('أسانسير');
    if(has(v.meters))chips.push(v.meters);
    if(has(v.legal||v.buildingLegal))chips.push(v.legal||v.buildingLegal);
    if(chips.length){
      const cy=Math.min(y+h-48,yy+1);let cx=x+w-19;
      ctx.font='700 11px Cairo, Arial';ctx.textAlign='right';ctx.textBaseline='middle';ctx.direction='rtl';
      chips.slice(0,3).forEach((ch,i)=>{const cw=Math.min(150,ctx.measureText(ch).width+28);cx-=cw;const cg=ctx.createLinearGradient(cx,cy,cx+cw,cy+29);cg.addColorStop(0,'#0A4A49');cg.addColorStop(1,'#031F25');ctx.fillStyle=cg;roundRect(ctx,cx,cy,cw,29,15);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=1;roundRect(ctx,cx,cy,cw,29,15);ctx.stroke();ctx.fillStyle='#FFF8E8';ctx.fillText(ch,cx+cw/2,cy+14.5,cw-12);cx-=8;});
    }
    // Original description is retained in a readable bottom area.
    if(has(v.desc)){
      const descY=Math.min(y+h-103,Math.max(yy+34,y+h-98));
      ctx.strokeStyle='#DCC79F';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+22,descY-9);ctx.lineTo(x+w-22,descY-9);ctx.stroke();
      rtl(ctx,'تفاصيل العقار',x+w-26,descY,w-52,11,'#9B7134','700',1);
      rtl(ctx,v.desc,x+w-26,descY+18,w-52,11,'#514A3D','500',3);
    }
    ctx.restore();
  }
  function drawPage(kind,items,pageNo,totalPages){
    const c=document.createElement('canvas');c.width=A4W;c.height=A4H;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;
    const teal='#052D31',teal2='#0A4848',gold='#C99A45',goldLight='#F4D99E',ivory='#F7F0E4',ink='#202725';
    // Warm champagne paper with a subtle central glow.
    ctx.fillStyle=ivory;ctx.fillRect(0,0,A4W,A4H);
    const glow=ctx.createRadialGradient(A4W*.50,A4H*.43,30,A4W*.50,A4H*.43,A4W*.78);
    glow.addColorStop(0,'rgba(255,255,255,.98)');glow.addColorStop(.55,'rgba(255,250,239,.48)');glow.addColorStop(1,'rgba(198,155,83,.13)');ctx.fillStyle=glow;ctx.fillRect(0,0,A4W,A4H);
    // Ornamental deep-teal frame with double gold keylines.
    ctx.strokeStyle=teal;ctx.lineWidth=25;roundRect(ctx,13,13,A4W-26,A4H-26,48);ctx.stroke();
    ctx.strokeStyle=gold;ctx.lineWidth=5;roundRect(ctx,31,31,A4W-62,A4H-62,39);ctx.stroke();
    ctx.strokeStyle=goldLight;ctx.lineWidth=2;roundRect(ctx,43,43,A4W-86,A4H-86,32);ctx.stroke();
    // Premium title plaque.
    const hx=105,hy=66,hw=A4W-210,hh=155;
    const hg=ctx.createLinearGradient(hx,hy,hx+hw,hy+hh);hg.addColorStop(0,'#031F25');hg.addColorStop(.5,'#0A4A49');hg.addColorStop(1,'#031F25');
    ctx.fillStyle=hg;roundRect(ctx,hx,hy,hw,hh,58);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=7;roundRect(ctx,hx,hy,hw,hh,58);ctx.stroke();
    ctx.strokeStyle=goldLight;ctx.lineWidth=2;roundRect(ctx,hx+10,hy+10,hw-20,hh-20,49);ctx.stroke();
    ctx.font='800 43px Cairo, Arial, sans-serif';ctx.fillStyle='#FFF5DF';ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(kind==='clients'?'عملاء DREAM HOUSE':'فرص عقارية مميزة',A4W/2,hy+24,hw-90);
    ctx.font='700 21px Cairo, Arial, sans-serif';ctx.fillStyle='#E7C98E';ctx.fillText(kind==='clients'?'طلبات واهتمامات العملاء':'اختيارات عقارية مميزة لمستقبل أفضل',A4W/2,hy+83,hw-110);
    // Contact strip beneath the plaque.
    ctx.fillStyle='#FFF9ED';roundRect(ctx,M+28,hy+hh+15,A4W-2*M-56,58,20);ctx.fill();ctx.strokeStyle='#D7B36E';ctx.lineWidth=2;roundRect(ctx,M+28,hy+hh+15,A4W-2*M-56,58,20);ctx.stroke();
    rtl(ctx,'Engineer Ahmed Galal',A4W/2+430,hy+hh+32,370,16,teal,'700',1);
    ltr(ctx,'01035032020',M+62,hy+hh+34,16,'#8D672E','700');
    ltr(ctx,'01005222621',M+270,hy+hh+34,16,'#8D672E','700');
    if(kind==='clients'){
      const y=hy+hh+92,w=A4W-2*M-56,h=A4H-y-150;ctx.fillStyle='#FFFCF5';roundRect(ctx,M+28,y,w,h,22);ctx.fill();ctx.strokeStyle='#D9C49A';ctx.lineWidth=3;ctx.stroke();
      items.forEach((x,i)=>{const yy=y+25+i*300;if(yy+270>y+h)return;rtl(ctx,x.name||'عميل',A4W-M-60,yy,600,22,teal,'800',1);const fs=[['الهاتف',x.phone],['الطلب',x.type],['الميزانية',money(x.budget)],['المنطقة',x.area||'كل الفيوم'],['الحالة',x.status],['ملاحظات',x.notes||'لا توجد ملاحظات']].filter(f=>has(f[1]));fs.forEach((f,j)=>drawField(ctx,f,M+58+(j%3)*((w-78)/3+9),yy+48+Math.floor(j/3)*82,(w-78)/3,68));ctx.strokeStyle='#E6D4B2';ctx.beginPath();ctx.moveTo(M+58,yy+270);ctx.lineTo(A4W-M-58,yy+270);ctx.stroke()});
    }else{
      const gap=22,top=hy+hh+92,bottom=112,cols=2,rows=3,cardW=Math.floor((A4W-2*M-56-gap)/2),cardH=Math.floor((A4H-top-bottom-gap*(rows-1))/rows);
      items.forEach((x,i)=>{const col=1-(i%2),row=Math.floor(i/2);drawCard(ctx,x,M+28+col*(cardW+gap),top+row*(cardH+gap),cardW,cardH,(pageNo-1)*6+i)});
    }
    // Signature footer with gold dividers and compact contact identity.
    const fy=A4H-94;ctx.fillStyle=teal;roundRect(ctx,M+28,fy-12,A4W-2*M-56,58,18);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=2;roundRect(ctx,M+28,fy-12,A4W-2*M-56,58,18);ctx.stroke();
    ctx.font='700 17px Cairo, Arial, sans-serif';ctx.fillStyle='#FFF4DA';ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('DREAM HOUSE  ·  استثمر بذكاء',A4W/2,fy+5,600);
    rtl(ctx,`عدد العروض: ${items.length}`,A4W-M-55,A4H-48,250,10,'#F3D79C','600',1);
    ltr(ctx,`${new Date().toLocaleDateString('ar-EG')}   ·   ${pageNo} / ${totalPages}`,M+55,A4H-48,10,'#F3D79C','600');
    return c;
  }
  function ascii(s){return new TextEncoder().encode(s)}
  function addPdf(jpegs){
    const objects=[],add=p=>{objects.push(p);return objects.length},catalog=add([]),pages=add([]),pageRefs=[];
    jpegs.forEach((data,i)=>{const b64=data.split(',')[1],bin=atob(b64),bytes=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);const img=add([ascii(`<< /Type /XObject /Subtype /Image /Width ${A4W} /Height ${A4H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`),bytes,ascii('\nendstream')]);const content=`q\n595.28 0 0 841.89 0 0 cm\n/Im${i+1} Do\nQ`;const cr=add([ascii(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)]);const pr=add([ascii(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${i+1} ${img} 0 R >> >> /Contents ${cr} 0 R >>`)]);pageRefs.push(pr)});
    objects[catalog-1]=[ascii(`<< /Type /Catalog /Pages ${pages} 0 R >>`)];objects[pages-1]=[ascii(`<< /Type /Pages /Kids [${pageRefs.map(r=>r+' 0 R').join(' ')}] /Count ${pageRefs.length} >>`)];
    const header=ascii('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');let chunks=[header],offsets=[0],pos=header.length;objects.forEach((parts,i)=>{const h=ascii(`${i+1} 0 obj\n`),t=ascii('\nendobj\n');offsets.push(pos);chunks.push(h);pos+=h.length;for(const part of parts){chunks.push(part);pos+=part.length}chunks.push(t);pos+=t.length});const xrefPos=pos;let xref=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;for(let i=1;i<offsets.length;i++)xref+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';xref+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;chunks.push(ascii(xref));return new Blob(chunks,{type:'application/pdf'});
  }
  window.DreamHousePDF={preview(kind,items,pageNo=1,totalPages=1){return drawPage(kind,items,pageNo,totalPages)},async export(kind,items,filename){if(!Array.isArray(items)||!items.length)throw new Error('لا توجد بيانات للتصدير');const perPage=kind==='clients'?3:6,groups=[];for(let i=0;i<items.length;i+=perPage)groups.push(items.slice(i,i+perPage));const jpegs=[];for(let i=0;i<groups.length;i++){const c=drawPage(kind,groups[i],i+1,groups.length);jpegs.push(c.toDataURL('image/jpeg',0.97));await new Promise(r=>setTimeout(r,0))}const blob=addPdf(jpegs),file=new File([blob],filename,{type:'application/pdf'});if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:filename});return 'shared'}catch(e){if(e?.name==='AbortError')return 'cancelled'}}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},30000);return 'downloaded'}};
})();
