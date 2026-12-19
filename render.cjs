// Run with Node.js and FFmpeg. All audio, text and design inputs are local.
const fs=require('node:fs'), path=require('node:path'),crypto=require('node:crypto');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const {W,H,backdrop,text,verseNumber}=require('./art.cjs');
process.chdir(__dirname);
const data=require('./data/096.json');
const cues=data.cues, audio='assets/096-sudais.mp3', output='output/Al-Alaq-Sudais.mp4';
const fps=30, center=843, step=212;
if(!GlobalFonts.registerFromPath('assets/AmiriQuran.ttf','AmiriQuran'))throw Error('Amiri Quran font is missing');
if(crypto.createHash('sha256').update(fs.readFileSync(audio)).digest('hex')!==data.audioSHA256)
  throw Error('This timing map only matches the bundled recording.');
if(cues.length!==20||!cues.every((x,i)=>x.ayah===i&&x.text&&x.endMs>x.startMs&&x.startMs===(cues[i-1]?.endMs||0)))
  throw Error('Expected the basmala followed by 19 continuous verse cues.');
const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',audio]));
if(!(duration*1000>=cues.at(-1).endMs))throw Error('The audio ends early');
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));

// Each marker sits midway between two rows when the audio crosses a verse
// boundary. Hermite interpolation keeps a steady, forward-only reading motion.
const knots=cues.map(c=>[c.startMs,c.ayah-0.5]);
knots[0][1]=-.18;
knots.push([cues.at(-1).endMs,19.13]);
const slopes=knots.slice(1).map(([x,y],i)=>(y-knots[i][1])/(x-knots[i][0]));
const rates=knots.map((_,i)=>i===0?slopes[0]:i===slopes.length?0:
  2*slopes[i-1]*slopes[i]/(slopes[i-1]+slopes[i]));
function scroll(ms) {
  const i=knots.findIndex(k=>k[0]>ms)-1;
  if(i<0)return ms<=0?knots[0][1]:knots.at(-1)[1];
  const [a,p]=knots[i], [b,q]=knots[i+1], d=b-a,u=(ms-a)/d;
  return p+(q-p)*smooth(u)+d*u*(1-u)*((1-u)*rates[i]-u*rates[i+1]);
}
function makeLine(cue,bright) {
  const c=createCanvas(W,step),g=c.getContext('2d');
  const i=cue.ayah, nWidth=i?92:0,room=854-nWidth;
  let size=i?90:96;
  const measure=()=>{g.font=size+'px AmiriQuran';return g.measureText(cue.text).width;};
  while(measure()>room)size--;
  const w=measure(),mid=511,base=step/2+size*.274;
  const ink=bright?'#fff3cf':'#b5cfca';
  if(i)verseNumber(g,mid-(w+nWidth)/2+36,step/2+6,i,bright?'#f9ce81':'#a8b5a4');
  text(g,cue.text,mid+nWidth/2,base,size,ink);
  const pixels=c.data();
  let top=step,bottom=0,left=W,right=0;
  for(let k=3;k<pixels.length;k+=4)if(pixels[k]>5){
    const x=(k>>2)%W, y=Math.floor((k>>2)/W);
    top=Math.min(y,top);bottom=Math.max(y,bottom);left=Math.min(x,left);right=Math.max(x,right);
  }
  if(left<60||right>955||top<1||bottom>=step-1||bottom<top)throw Error('Check verse '+i+' bounds '+[left,top,right,bottom]);
  return c;
}
async function main(){
  fs.mkdirSync('output',{recursive:true});
  const base=await backdrop(data);
  const lines=cues.map(cue=>[makeLine(cue,false),makeLine(cue,true)]);
  const c=createCanvas(W,H),g=c.getContext('2d');
  const render=ms=>{
    g.globalAlpha=1;g.drawImage(base,0,0);
    const pos=scroll(ms);
    for(const [i,cue] of cues.entries()){
      const offset=(i-pos)*step;
      const vis=1-smooth((Math.abs(offset)-185)/120);
      if(vis<.001)continue;
      const active=(i===0?1:smooth((ms-cue.startMs+170)/340))*
                   (i===19?1:1-smooth((ms-cue.endMs+170)/340));
      const y=center+offset-step/2;
      const alpha=.63*vis;
      if(active<.999){
        g.globalAlpha=alpha*(1-active);g.drawImage(lines[i][0],0,y);
      }
      if(active>.001){
        g.globalAlpha=vis*active;g.drawImage(lines[i][1],0,y);
      }
    }
    g.globalAlpha=1;
  };
  const arg=process.argv[2];
  if(arg==='--proof'){
    for(const t of [0,4050,15400,49100,64300,66800]){
      render(t);fs.writeFileSync('output/frame-'+t+'.png',c.toBuffer('image/png'));
    }
    return;
  }
  const coverTime=(cues[1].startMs+cues[1].endMs)/2;
  render(coverTime);fs.writeFileSync('output/Al-Alaq-cover.jpg',c.toBuffer('image/jpeg',93));
  const count=Math.ceil(duration*fps);
  const notice=fs.readFileSync('licenses/Tanzil.txt','utf8').trim();
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',
    '-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(fps),'-i','pipe:0',
    '-i',audio,'-map','0:v:0','-map','1:a:0','-map_metadata','-1',
    '-c:v','libx264','-preset','fast','-threads','6','-crf','17','-pix_fmt','yuv420p',
    '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-g','90','-movflags','+faststart','-c:a','aac','-b:a','192k','-af','volume=-7dB',
    '-metadata','title='+data.title,'-metadata','artist='+data.reciter,
    '-metadata','comment=Audio and ayah timings from MP3Quran.net • Sheikh Sudais portrait by Sazwanmisuari, CC0 • Text https://tanzil.net/\n'+notice,
    output],{stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(let f=0;f<count;f++){
    render(f*1000/fps);
    if(!ff.stdin.write(c.data()))await once(ff.stdin,'drain');
    if(f%(fps*10)===0)console.log('Rendered',f/fps,'seconds');
  }
  ff.stdin.end();
  if((await done)[0]!==0)throw Error('FFmpeg failed');
  console.log('Exported',count,'frames to',path.resolve(output));
}
main().catch(err=>{console.error(err);process.exitCode=1;});
