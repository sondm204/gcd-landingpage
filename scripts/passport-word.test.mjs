import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {passportWord} from '../lib/games/passport-word.ts';
import {DecodeHintType,RGBLuminanceSource,BinaryBitmap,HybridBinarizer,QRCodeReader} from '@zxing/library';
const require=createRequire(import.meta.url),JSZip=createRequire(require.resolve('docx'))('jszip');
const {PNG}=createRequire(require.resolve('qrcode'))('pngjs');
test('Word export embeds a decodable QR per booth with codes and page breaks',async()=>{
 const stations=[{code:'TM01',name:'Booth One',url:'https://example.test/game/check-in#code='+'a'.repeat(64)},{code:'VH01',name:'Booth Two',url:'https://example.test/game/check-in#code='+'b'.repeat(64)}];
 const zip=await JSZip.loadAsync(await passportWord(stations));
 const xml=await zip.file('word/document.xml').async('string');
 assert(xml.includes('TM01'));assert(xml.includes('VH01'));assert(xml.includes('pageBreakBefore'));
 const images=Object.keys(zip.files).filter(name=>name.startsWith('word/media/')&&name.endsWith('.png'));
 assert.equal(images.length,2);
 const decoded=[];
 for(const name of images){const image=PNG.sync.read(await zip.file(name).async('nodebuffer')),gray=new Uint8ClampedArray(image.width*image.height);for(let i=0;i<gray.length;i++)gray[i]=image.data[i*4];decoded.push(new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(gray,image.width,image.height))),new Map([[DecodeHintType.PURE_BARCODE,true]])).getText());}
 assert.deepEqual(decoded.sort(),stations.map(s=>s.url).sort());
});
