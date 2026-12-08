const $=id=>document.getElementById(id);
const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
export class UI{
 constructor(){this.panel=$('missionPanel');this.hud=$('hud');this.result=$('resultScreen');this.loading=$('loading');}
 renderMission(m,index){
  $('chapterNumber').textContent=String(index+1).padStart(2,'0');$('chapterName').innerHTML=m.chapter.replace(' ','<br>');
  $('sector').textContent=m.sector;$('missionCode').textContent=m.code;$('missionTitle').innerHTML=m.name.replace(' ','<br><i>')+'</i>';
  $('missionCopy').textContent=m.copy;$('objectiveText').textContent=m.objective;
  $('clueList').innerHTML=m.clues.map((c,i)=>'<div class="clue"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+c+'</b><i>CONFIRMED</i></div>').join('');
 }
 showHud(m){
  this.panel.classList.add('hidden');this.result.classList.add('hidden');this.hud.classList.remove('hidden');
  $('hudMission').textContent=String(m.code)+' / '+m.name;$('windReadout').textContent=(m.wind>0?'→ ':'← ')+Math.abs(m.wind).toFixed(1)+' M/S';
  $('scopeWind').textContent=Math.abs(m.wind).toFixed(1)+' M/S';$('windValue').textContent=Math.abs(m.wind).toFixed(1);$('windIndicator').style.left=(50+m.wind*5)+'%';$('rangeReadout').textContent=m.range+' M';
  $('hudClues').innerHTML=m.clues.map((c,i)=>'<div class="intel-row"><span>'+(i+1)+' / '+c+'</span><em>CHECK</em></div>').join('');
  $('shotStatus').textContent='ROUND CHAMBERED';$('fireButton').disabled=false;
 }
 setShotStatus(s){$('shotStatus').textContent=s;$('fireButton').disabled=true}
 showResult({success,exposure,elapsed,mission}){
  this.hud.classList.add('hidden');this.result.classList.remove('hidden');
  $('resultStamp').textContent=success?'CONFIRMED':'COMPROMISED';
  $('resultStamp').style.color=success?'#d8ff51':'#ff936e';$('resultStamp').style.borderColor=success?'#d8ff51':'#ff936e';
  $('resultTitle').innerHTML=success?'OBJECTIVE<br><i>COMPLETE</i>':'MISSION<br><i>COMPROMISED</i>';
  $('resultCopy').textContent=success?'Visual match confirmed. The courier was correctly identified. Operation concluded.':'The selected individual did not match the complete profile. Review the intelligence and try again.';
  $('resultAccuracy').textContent=success?'100%':'0%';$('resultExposure').textContent=exposure;$('resultTime').textContent=time(elapsed);
  $('nextMissionButton').style.display=success?'flex':'none';$('replayButton').textContent=success?'REPLAY OPERATION':'RETRY OPERATION';
 }
 showBriefing(){this.result.classList.add('hidden');this.hud.classList.add('hidden');this.panel.classList.remove('hidden')}
 hideLoading(){this.loading.style.opacity='0';setTimeout(()=>this.loading.remove(),550)}
 toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)}
}
