import { PDFDocument, StandardFonts, rgb, PDFName, PDFString } from 'npm:pdf-lib@1.17.1';
import { change, number, flagText, type CarouselData } from './carouselRules.ts';
export async function carouselPdf(d:CarouselData) {
  const doc=await PDFDocument.create(); const font=await doc.embedFont(StandardFonts.Helvetica);const bold=await doc.embedFont(StandardFonts.HelveticaBold);
  doc.setTitle(`Cyprus in Numbers - ${d.title} - ${d.cy.period}`);doc.setAuthor('BHub Network | Cyprus Edition');
  const navy=rgb(.035,.075,.15),sky=rgb(.32,.76,.97),white=rgb(.95,.97,1),muted=rgb(.65,.74,.83);
  const delta=change(d);const units=d.unit.startsWith('%')?'percentage points':'points';
  const slides=[
    {title:'CYPRUS IN NUMBERS',big:d.title,lines:[`Official figures | ${d.cy.period}`,'A weekly briefing for professionals','and business leaders.']},
    {title:d.title.toUpperCase(),big:`${number(d.cy.value)}`,lines:[`Cyprus | ${d.unit} | ${d.cy.period}`,`Previous month (${d.previous.period}): ${number(d.previous.value)}`,`Change: ${delta>0?'+':''}${number(delta)} ${units}`,`Source notes: CY ${flagText(d.cy.flag)}; previous ${flagText(d.previous.flag)}`]},
    {title:'THE EU COMPARISON',big:`${number(d.eu.value)}`,lines:[`EU-27 | ${d.unit} | ${d.eu.period}`,`Cyprus: ${number(d.cy.value)} for the same month`,`Source note: EU ${flagText(d.eu.flag)}`,'Compare like-for-like periods and definitions.']},
    {title:'WHAT THE FIGURE MEANS',big:'Read it correctly.',lines:[d.meaning]},
    {title:'FOR BUSINESS LEADERS',big:'A question to ask.',lines:[d.question,'National indicators are context,','not a forecast for your company.']},
    {title:'FOLLOW THE CYPRUS EDITION',big:'From data to context.',lines:['Explore the Barometer and economy figures','at bhubnetwork.com/public-opinion-barometer',`Reference month: ${d.cy.period}`,'Official source: Eurostat / European Commission','Figures may be revised. Not investment advice.']},
  ];
  for(const [i,s] of slides.entries()) {
    const page=doc.addPage([540,675]);page.drawRectangle({x:0,y:0,width:540,height:675,color:navy});page.drawRectangle({x:32,y:579,width:476,height:2,color:sky});
    const text=(t:string,x:number,y:number,size:number,color=white,f=font)=>page.drawText(t,{x,y,size,color,font:f});
    text('BHUB NETWORK',32,627,18,white,bold);text('CYPRUS EDITION',32,604,10,sky,bold);text(s.title,32,547,12,sky,bold);
    const wrap=(t:string,size:number,f=font)=>{const lines:string[]=[];let line='';for(const word of t.split(/\s+/)){const next=line?`${line} ${word}`:word;if(f.widthOfTextAtSize(next,size)>476){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);return lines;};
    let y=486;for(const line of wrap(s.big,36,bold)){text(line,32,y,36,white,bold);y-=44;}y-=30;
    for(const line of s.lines){for(const part of wrap(line,17)){text(part,32,y,17);y-=25;}y-=14;}
    if(y<108)throw new Error('Carousel copy exceeds slide layout');
    text('SOURCE: EUROSTAT / EUROPEAN COMMISSION',32,69,9,muted);text(`${d.cy.period} | ${d.code} | ${i+1} / 6`,32,49,9,muted);
    if(i===5){const link=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[32,108,508,520],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(d.link)}}));page.node.set(PDFName.of('Annots'),doc.context.obj([link]));}
  }
  return doc.save();
}