/* مُنشئ PDF بسيط دون مكتبات: كل صفحة بمقاس البطاقة بالضبط وتحوي صورة JPEG واحدة (DCTDecode) بحجم الصفحة كاملاً. */
function buildPdfBlob(pages,wMm,hMm){
  const W=wMm*72/25.4,H=hMm*72/25.4,f=n=>n.toFixed(3),enc=new TextEncoder(),parts=[],offs=[];let len=0;
  const push=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length};
  push('%PDF-1.4\n');push(new Uint8Array([37,226,227,207,211,10]));
  const n=pages.length,total=2+3*n;
  const obj=(id,body,stream)=>{offs[id]=len;push(`${id} 0 obj\n${body}\n`);if(stream){push('stream\n');push(stream);push('\nendstream\n')}push('endobj\n')};
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,`<< /Type /Pages /Kids [${pages.map((_,i)=>`${3+3*i} 0 R`).join(' ')}] /Count ${n} >>`);
  pages.forEach((p,i)=>{
    const pg=3+3*i,ct=pg+1,im=pg+2,c=`q ${f(W)} 0 0 ${f(H)} 0 0 cm /Im0 Do Q`;
    obj(pg,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(W)} ${f(H)}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
    obj(ct,`<< /Length ${c.length} >>`,c);
    obj(im,`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`,p.jpeg);
  });
  const xo=len;let x=`xref\n0 ${total+1}\n0000000000 65535 f \n`;
  for(let i=1;i<=total;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
  push(x);push(`trailer\n<< /Size ${total+1} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}
