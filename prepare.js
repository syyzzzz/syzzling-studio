const $=id=>document.getElementById(id),msg=s=>$('msg').textContent=s, player=$('player');
let tracks=[],melody,marks=[],url,buffer;
const promptMidi=$('prompt').textContent;
function mode(m){
 player.pause();$('recording').hidden=m;$('midi').hidden=!m;
 $('midiTab').ariaSelected=String(m);$('audioTab').ariaSelected=String(!m);msg('');
 $('prompt').textContent=m?promptMidi:'$syzzling-studio Merge plan.json into a copy of my existing show.json and verify cue timing.';
}
$('midiTab').onclick=()=>mode(true);$('audioTab').onclick=()=>mode(false);
function download(name,obj){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
$('mid').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 $('score').hidden=true;msg('Reading MIDI…');
 try{
 if(f.size>4000000)throw Error('Choose a MIDI file under 4 MB.');
 const bytes=await f.arrayBuffer(),view=new DataView(bytes);
 if(view.getUint32(0)!==0x4d546864||view.getUint16(8)>1||view.getUint16(12)>=32768)throw Error('Choose a standard type 0 or 1 MIDI file with beat timing.');
 tracks=new Midi(bytes).tracks.filter(t=>t.notes.length&&!t.instrument.percussion);
 if(!tracks.length)throw Error('No pitched tracks found.');
 $('track').replaceChildren(...tracks.map((t,i)=>new Option((t.name||'Track '+(i+1))+' · '+t.notes.length+' notes',i)));
 $('score').hidden=false;pick()
 }catch(err){msg('Cannot load MIDI. '+err.message)}
};
function pick(){
 $('save').hidden=true;msg('');$('info').textContent='';
 const list=tracks[+$('track').value].notes,notes=[],g=$('roll').getContext('2d');
 g.clearRect(0,0,1500,210);g.fillStyle='#d5fb46';
 if(list.length>4000)return msg('Choose a track with 4,000 notes or fewer.');
 const end=Math.max(...list.map(n=>n.time+n.duration));
 if(!Number.isFinite(end)||end>1200||end<=0)return msg('Use a melody up to 20 minutes long.');
 const low=Math.min(...list.map(n=>n.midi)),high=Math.max(...list.map(n=>n.midi));
 let cursor=0;
 for(const n of list){
 g.fillRect(1500*n.time/end,190-174*(n.midi-low)/Math.max(1,high-low),Math.max(1,1500*n.duration/end-1),9)
 if(n.time<cursor-1e-6)return msg('Notes overlap. Choose a monophonic track or separate the chords in your MIDI editor.');
 if(n.duration<=0||n.midi===0)return msg('Remove zero-length notes and MIDI pitch 0.');
 if(n.time>cursor+1e-6)notes.push([0,n.time-cursor]);
 notes.push([n.midi,n.duration]);cursor=n.time+n.duration
 }
 melody={bpm:60,t0:0.3,notes,lyrics:list.map(()=>'la').join(' ')};
 $('info').textContent=list.length+' syllables · '+end.toFixed(2)+' seconds + 0.3 s lead-in. Tempo changes are baked into note lengths.';$('save').hidden=false;
}
$('track').onchange=pick;$('save').onclick=()=>download('melody.json',melody);
function draw(){
 const g=$('wave').getContext('2d'),a=buffer.getChannelData(0);g.clearRect(0,0,1500,210);
 g.fillStyle='#d5fb46';for(let i=0;i<1500;i++){
 let peak=0;for(let j=Math.floor(i*a.length/1500);j<(i+1)*a.length/1500;j++)peak=Math.max(peak,Math.abs(a[j]));
 g.fillRect(i,105-peak*100,1,Math.max(1,peak*200))}
 g.fillStyle='#ff5931';for(const t of marks)g.fillRect(t/buffer.duration*1500,0,5,210);
 $('marks').replaceChildren(...marks.map((t,i)=>{const b=document.createElement('button');b.textContent=t.toFixed(2)+'s ×';b.onclick=()=>{marks.splice(i,1);draw()};return b}))
}
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 player.pause();$('wavebox').hidden=true;if(url)URL.revokeObjectURL(url);
 if(f.size>50000000)return msg('Use a recording under 50 MB.');
 msg('Reading recording…');
 try{
 const ctx=new OfflineAudioContext(1,1,16000);buffer=await ctx.decodeAudioData(await f.arrayBuffer());
 if(buffer.duration<2||buffer.duration>1200)return msg('Choose a recording from 2 seconds to 20 minutes.');
 player.src=url=URL.createObjectURL(f);marks=[];$('wavebox').hidden=false;draw();msg('Intro starts at 0. Add at least one more marker.')
 }catch{msg('Cannot decode this recording. Try WAV or MP3.')}
};
$('wave').onclick=e=>player.currentTime=e.offsetX/$('wave').clientWidth*buffer.duration;
$('mark').onclick=()=>{
 const t=+player.currentTime.toFixed(3);
 if(t<=0||t>=buffer.duration||marks.includes(t)||marks.length>=31)return msg('Select a new time inside the recording. Maximum 31 markers plus the intro.');
 marks.push(t);marks.sort((a,b)=>a-b);draw();msg('Last marker sets the final pose.')
};
$('plan').onclick=()=>{
 if(!marks.length)return msg('Add a marker for the ending pose first.');
 download('plan.json',{duration:buffer.duration,pose:'closeup',sections:[0,...marks].map((time,i)=>({time,label:i===0?'Intro':i===marks.length?'Final pose':'Section '+(i+1)}))})
};
