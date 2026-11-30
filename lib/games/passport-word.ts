import { AlignmentType,Document,HeadingLevel,ImageRun,Packer,Paragraph,TextRun } from "docx";
import QRCode from "qrcode";

export async function passportWord(stations:{code:string;name:string;url:string}[]) {
 const children=[];
 for(const [index,station] of stations.entries()){
  const image=await QRCode.toBuffer(station.url,{width:900,margin:4,errorCorrectionLevel:'M'});
  children.push(
   new Paragraph({text:'Global Citizens Day 2026',heading:HeadingLevel.TITLE,alignment:AlignmentType.CENTER,pageBreakBefore:index>0,spacing:{after:180}}),
   new Paragraph({text:'Hộ chiếu Di sản',alignment:AlignmentType.CENTER,spacing:{after:360}}),
   new Paragraph({children:[new TextRun({text:station.code,bold:true,size:48,color:'08275C'})],alignment:AlignmentType.CENTER,spacing:{after:180}}),
   new Paragraph({text:station.name,alignment:AlignmentType.CENTER,spacing:{after:300}}),
   new Paragraph({children:[new ImageRun({type:'png',data:image,transformation:{width:340,height:340},altText:{title:station.code,description:`QR nhận dấu ${station.name}`,name:station.code}})],alignment:AlignmentType.CENTER,spacing:{after:300}}),
   new Paragraph({text:'Quét QR để nhận dấu vào Hộ chiếu Di sản',alignment:AlignmentType.CENTER}),
  );
 }
 return Packer.toBuffer(new Document({creator:'Global Citizens Day 2026',title:'Mã QR gian hàng',styles:{default:{document:{run:{font:'Arial',size:26},paragraph:{spacing:{after:160}}}}},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1134,right:1134}}},children}]}));
}
