/** Build the documentation site from the canonical operator inventory. */
export function createSite(read) {
  const manifest=JSON.parse(read("manifest/operators.json"));
  const buckets=JSON.parse(read("manifest/buckets.json"));
  const repo="https://github.com/hansschenker/rxjs-operator-supercard";
  const entries=manifest.operators;
  const ids=new Set(buckets.map(b=>b.id));
  const names=new Set(entries.map(e=>e.operator));
  const fail=m=>{throw new Error(m)};
  if(ids.size!==buckets.length||names.size!==entries.length||entries.length!==manifest.total)fail("Invalid inventory totals or duplicate entries");
  if(entries.some(e=>!ids.has(e.bucket)||!/^[A-Za-z][A-Za-z0-9]*$/.test(e.operator)))fail("Unknown bucket or invalid operator name");
  const ready=e=>e.status!=="planned" && typeof e.card==="string";
  if(entries.some(e=>e.status!=="planned"&&!ready(e)))fail("Authored operator missing a card path");
  if(entries.some(e=>e.status==="planned"&&e.card))fail("Planned operator unexpectedly has a card path");
  const authored=entries.filter(ready);
  if(authored.length!==manifest.authored)fail("Authored count does not match manifest");
  const groups=buckets.map(b=>{
    const items=entries.filter(e=>e.bucket===b.id);
    if(b.order){
      const order=new Map(b.order.map((name,i)=>[name,i]));
      if(order.size!==b.order.length||b.order.some(n=>!items.some(e=>e.operator===n)))fail("Invalid bucket order: "+b.id);
      items.sort((a,c)=>(order.get(a.operator)??Infinity)-(order.get(c.operator)??Infinity));
    }
    return {...b,items};
  });
  const ordered=groups.flatMap(g=>g.items.filter(ready));
  const route=e=>"/operators/"+e.operator;
  const bucketRoute=b=>"/buckets/"+b.id;
  const status=e=>!ready(e)?"Planned":e.status==="verified"?"Verified":e.status==="authored-tests-pending"?"Authored · tests pending":"Authored";
  const nameLink=e=>ready(e)?`[${e.operator}](${route(e)}.md)`:`\`${e.operator}\``;
  const table=items=>["| Operator | Bucket | Status | Reference |","|---|---|---|---|",...items.map(e=>`| ${nameLink(e)} | [${e.bucket}](/buckets/${e.bucket}.md) | ${status(e)} | [7.8.2 source](${e.source}) |`)].join("\n");
  const files=new Map();
  const put=(p,content)=>{if(files.has(p))fail("Duplicate output: "+p);files.set(p,content)};
  const fm=(values)=>"---\n"+Object.entries(values).map(([k,v])=>`${k}: ${JSON.stringify(v)}`).join("\n")+"\n---\n\n";
  const link=e=>e?{text:e.operator,link:route(e)}:false;
  const normalize=(path)=>{
    const out=[];
    for(const p of path.split("/")){
      if(p==="."||!p)continue;
      if(p===".."){if(!out.length)fail("Path escapes repository");out.pop()}else out.push(p);
    }
    return out.join("/");
  };
  // Protect unquoted TypeScript type expressions from Vue's HTML parser.
  const escapeProseTypes=md=>{
    let fenced=false;
    return md.split("\n").map(line=>{
      if(/^\s*```/.test(line)){fenced=!fenced;return line}
      if(fenced)return line;
      return line.split(/(`[^`]*`)/g).map((part,i)=>i%2?part:part.replace(/\b(Observable(?:Input)?<[^>\n]+>)/g,"`$1`")).join("");
    }).join("\n");
  };
  const rewriteDoc=(md,dir,operator)=>{
    let images=0;
    const converted=md.replace(/!\[([^\]]*)\]\((?:\.\/)?supercard\.svg\)/g,(_,alt)=>{
      images++;
      return `![${alt}](/supercards/${operator}.svg)`;
    }).replace(/(?<!!)\[([^\]\n]+)\]\(([^)\s]+)\)/g,(all,label,url)=>{
      if(/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(url))return all;
      const [file,fragment]=url.split("#");
      return `[${label}](${repo}/blob/main/${normalize(dir+"/"+file)}${fragment?"#"+fragment:""})`;
    });
    if(images!==1)fail("Expected one canonical SVG reference: "+operator);
    return escapeProseTypes(converted);
  };
  const first=ordered[0];
  const hero={
    name:"RxJS Operator Supercards",text:"Algebra, Behavior and Execution",
    tagline:`RxJS ${manifest.rxjsVersion} · ${authored.length} of ${manifest.total} Supercards authored · ${groups.length} behavior families`,
    actions:[{theme:"brand",text:"Browse Supercards",link:"/buckets/"},{theme:"alt",text:"Operator index",link:"/operators/"},...(first?[{theme:"alt",text:"Start with "+first.operator,link:route(first)}]:[])]
  };
  put("index.md",fm({layout:"home",hero,features:[{title:"Algebra",details:"Labeled ports, Observable arity and Cω signatures."},{title:"Behavior",details:"State, time, lifecycle, cancellation and sharing rules."},{title:"Execution",details:"Aligned marble diagrams and explicit virtual-time examples."}]})+
    `## Learn by behavior family\n\nOne operator. One Supercard. Three dimensions of understanding.\n\n[Browse all ${groups.length} production buckets](/buckets/index.md) · [Find an operator](/operators/index.md) · [Visual standard](/guide/visual-standard.md)\n\nAuthored cards are available to read. Runtime verification is tracked separately; planned operators are not presented as finished.\n`);
  put("operators/index.md",fm({title:"Operator index",aside:false,prev:false,next:false})+"# Operator index\n\n"+`${authored.length} of ${manifest.total} Supercards authored. Search by operator name or browse by behavior family. Planned entries link only to the upstream source and bucket overview.\n\n`+table([...entries].sort((a,b)=>a.operator.localeCompare(b.operator,"en")))+"\n");
  put("buckets/index.md",fm({title:"Behavior families",aside:false,prev:false,next:false})+"# Behavior families\n\n| Bucket | Family | Authored / planned |\n|---|---|---:|\n"+groups.map(g=>`| [${g.id}](${bucketRoute(g)}.md) | [${g.title}](${bucketRoute(g)}.md) | ${g.items.filter(ready).length} / ${g.items.length} |`).join("\n")+"\n");
  for(const group of groups){
    const completed=group.items.filter(ready);
    put(`buckets/${group.id}.md`,fm({title:`${group.id} — ${group.title}`,aside:false,prev:false,next:false})+`# ${group.id} — ${group.title}\n\n${completed.length} / ${group.items.length} Supercards authored.\n\n`+table(group.items)+"\n"+(completed.length?"\n## Supercard gallery\n\n"+completed.map(e=>`### ${e.operator}\n\n[Open ${e.operator} Supercard](${route(e)}.md)\n\n![${e.operator} Operator Supercard](/supercards/${e.operator}.svg)\n`).join("\n"):"\nThis bucket is planned. No Supercards have been authored yet.\n"));
  }
  ordered.forEach((e,i)=>{
    if(!new RegExp(`^cards/${e.bucket}-[a-z0-9-]+/${e.operator}$`).test(e.card))fail("Invalid card directory: "+e.card);
    const spec=JSON.parse(read(e.card+"/spec.json"));
    if(spec.operator!==e.operator||spec.rxjsVersion!==manifest.rxjsVersion||spec.bucket!==e.bucket)fail("Card specification mismatch: "+e.operator);
    const svg=read(e.card+"/supercard.svg");
    if(!/<svg[\s>]/.test(svg)||!/<\/svg>/.test(svg))fail("Invalid SVG: "+e.operator);
    put(`public/supercards/${e.operator}.svg`,svg);
    const body=rewriteDoc(read(e.card+"/README.md"),e.card,e.operator);
    put(`operators/${e.operator}.md`,fm({title:e.operator,description:spec.intention,aside:false,prev:link(ordered[i-1]),next:link(ordered[i+1])})+body+`\n\n---\n\n[${e.bucket} — bucket overview](/buckets/${e.bucket}.md) · [Operator index](/operators/index.md) · [Original SVG on GitHub](${repo}/blob/main/${e.card}/supercard.svg)\n`);
  });
  const standard=escapeProseTypes(read("spec/supercard-standard.md").replace(/\[([^\]]+)\]\(\.\.\/cards\/[^/]+\/([^/]+)\/README\.md\)/g,(all,label,op)=>names.has(op)&&authored.some(e=>e.operator===op)?`[${label}](/operators/${op}.md)`:all));
  put("guide/visual-standard.md",fm({title:"Visual standard",prev:false,next:false})+standard);
  const sidebar=[{text:"Browse",items:[{text:"Behavior families",link:"/buckets/"},{text:"Operator index",link:"/operators/"},{text:"Visual standard",link:"/guide/visual-standard"}]},...groups.map(g=>({text:`${g.id} · ${g.title}`,link:bucketRoute(g),...(g.items.some(ready)?{collapsed:g.id!=="B01",items:g.items.filter(ready).map(e=>({text:e.operator,link:route(e)}))}:{})}))];
  put("navigation.json",JSON.stringify({sidebar,authored:authored.length,total:manifest.total,buckets:groups.length},null,2)+"\n");
  const exists=target=>{
    const path=target.split("#")[0].replace(/^\//,"");
    return files.has(path)||files.has(path+".md")||files.has(path.replace(/\/?$/,"/")+"index.md")||files.has("public/"+path);
  };
  for(const [path,body] of files)if(path.endsWith(".md"))for(const [,target] of body.matchAll(/\]\((\/[^)\s]+)\)/g))if(!exists(target))fail("Broken generated link: "+path+" → "+target);
  const validateSidebar=items=>{for(const item of items){if(item.link&&!exists(item.link))fail("Broken sidebar route: "+item.link);if(item.items)validateSidebar(item.items)}};
  validateSidebar(sidebar);
  return files;
}
