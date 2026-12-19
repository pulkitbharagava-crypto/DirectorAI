/* DirectorAI — story analysis and 2D previsualization */
(() => {
  "use strict";
  const API_URL = window.DIRECTORAI_API_URL || "https://directorai-backend.onrender.com";
  const $ = (id) => document.getElementById(id);
  const scriptInput = $("scriptInput"), generateBtn = $("generateBtn"), clearBtn = $("clearBtn");
  const canvas = $("sceneCanvas"), ctx = canvas.getContext("2d");
  const status = $("sceneStatus"), analysisPanel = $("analysisPanel");
  const sceneSelect = $("sceneSelect"), shotSelect = $("shotSelect");
  const propertyPanel = $("dynamicProperties");
  const state = { analysis: null, sceneIndex: 0, shotIndex: 0, playing: false, raf: 0, started: 0, duration: 5000, recorder: null, chunks: [], characters: [], settings: {}, selectedShot: null };
  const esc = (v) => String(v ?? "");
  const asArray = (v) => Array.isArray(v) ? v : (v ? [v] : []);
  const currentScene = () => state.analysis?.scenes?.[state.sceneIndex] || null;
  const currentShot = () => currentScene()?.shots?.[state.shotIndex] || null;
  const text = (tag, value, cls) => { const e = document.createElement(tag); e.textContent = value; if (cls) e.className = cls; return e; };

  function updateWordCount() { $("wordCount").textContent = `${scriptInput.value.trim() ? scriptInput.value.trim().split(/\s+/).length : 0} words`; }
  function setStatus(message) { status.textContent = message; }
  function stopPlayback() { state.playing = false; cancelAnimationFrame(state.raf); $("playBtn").textContent = "▶ Play"; }

  function normalizeAction(action) {
    if (typeof action === "string") return { character: "", action_id: inferAction(action), description: action };
    const description = action.description || action.action || "Action";
    return { ...action, action_id: action.action_id || inferAction(description), description };
  }
  function inferAction(value) {
    const s = String(value).toLowerCase();
    const rules = [[/stair|climb|ascend/, "climb_stairs"], [/descend/, "descend_stairs"], [/fall|trip|slip/, "fall"], [/run|sprint/, "run"], [/walk|approach|enter|leave|exit/, "walk"], [/open.*door|door.*open/, "open_door"], [/close.*door|door.*close|slam/, "close_door"], [/pick.*up|grab|take/, "pick_up"], [/sit/, "sit"], [/stand|get up|rise/, "stand"], [/turn|look|glance/, "turn"], [/jump/, "jump"], [/drive|car/, "drive"], [/talk|say|speak/, "talk"]];
    return rules.find(([r]) => r.test(s))?.[1] || "custom";
  }
  function getObjects(scene, shot) {
    const list = [...asArray(scene?.objects), ...asArray(shot?.objects)];
    const actions = [...asArray(scene?.actions), ...asArray(shot?.actions)].map(normalizeAction);
    actions.forEach(a => { if (a.object) list.push({ name: a.object, kind: a.object }); });
    const unique = new Map();
    list.forEach(o => { const item = typeof o === "string" ? { name: o, kind: o } : o; if (item?.name) unique.set(item.name.toLowerCase(), item); });
    return [...unique.values()];
  }
  function environment(scene, shot) {
    return String(shot?.environment_type || scene?.environment_type || scene?.location || "indoor").toLowerCase();
  }
  function drawEnvironment(scene, shot) {
    const env = environment(scene, shot), detail = `${scene?.location || "Scene"} ${shot?.environment_details || ""}`.toLowerCase();
    const w = canvas.width, h = canvas.height;
    let sky = "#1d263b", ground = "#353b3d";
    if (/garden|park|forest|outdoor/.test(env + detail)) { sky = "#263d4b"; ground = "#294b38"; }
    if (/beach|sea|ocean/.test(env + detail)) { sky = "#34546b"; ground = "#b29b70"; }
    if (/street|road|vehicle/.test(env + detail)) { sky = "#303747"; ground = "#35373c"; }
    if (/kitchen|office|house|indoor|room|corridor|stairs/.test(env + detail)) { sky = "#292a36"; ground = "#49434a"; }
    const grad = ctx.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, sky); grad.addColorStop(1, ground); ctx.fillStyle = grad; ctx.fillRect(0,0,w,h);
    ctx.fillStyle = ground; ctx.fillRect(0,h*.72,w,h*.28);
    // Backdrop architecture / landscape
    if (/indoor|house|room|office|kitchen|corridor|stairs/.test(env + detail)) {
      ctx.fillStyle = "#484553"; ctx.fillRect(w*.08,h*.12,w*.84,h*.60);
      ctx.fillStyle = "#202431"; ctx.fillRect(w*.14,h*.18,w*.19,h*.28);
      ctx.strokeStyle = "#777789"; ctx.lineWidth=8; ctx.strokeRect(w*.14,h*.18,w*.19,h*.28);
      ctx.fillStyle="#171923"; ctx.fillRect(w*.72,h*.25,w*.13,h*.47);
      ctx.strokeStyle="#827c78"; ctx.lineWidth=10; ctx.strokeRect(w*.72,h*.25,w*.13,h*.47);
    } else if (/garden|park|forest|outdoor/.test(env + detail)) {
      for(let i=0;i<7;i++){const x=w*(.06+i*.145), y=h*(.25+(i%3)*.06); ctx.fillStyle="#244b39"; ctx.beginPath();ctx.arc(x,y,42,0,Math.PI*2);ctx.fill();ctx.fillStyle="#594638";ctx.fillRect(x-6,y+24,12,90);}
    } else if (/beach|sea|ocean/.test(env + detail)) { ctx.fillStyle="#4b8090";ctx.fillRect(0,h*.48,w,h*.24); }
    else if (/street|road|vehicle/.test(env + detail)) { ctx.fillStyle="#282b32";ctx.fillRect(0,h*.62,w,h*.2);ctx.setLineDash([35,24]);ctx.strokeStyle="#e5d9a7";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,h*.72);ctx.lineTo(w,h*.72);ctx.stroke();ctx.setLineDash([]); }
  }
  function drawStairs(x,y,w,h) { ctx.fillStyle="#77717a"; for(let i=0;i<6;i++){ctx.fillRect(x+i*w/6,y-i*h/6,w/6,h/6+3);ctx.strokeStyle="#aaa0a0";ctx.strokeRect(x+i*w/6,y-i*h/6,w/6,h/6+3);} }
  function drawDoor(x,y,w,h,open=false) { ctx.fillStyle="#644b3d";ctx.fillRect(x,y,w,h);ctx.strokeStyle="#b39a75";ctx.lineWidth=5;ctx.strokeRect(x,y,w,h);ctx.fillStyle="#d9b86e";ctx.beginPath();ctx.arc(x+w*.82,y+h*.52,5,0,Math.PI*2);ctx.fill(); if(open){ctx.fillStyle="#10131d";ctx.fillRect(x+w*.12,y+h*.05,w*.76,h*.9);} }
  function drawProp(item, i, total, progress) {
    const name=String(item.name||item.kind||"").toLowerCase(), hint=String(item.position_hint||"").toLowerCase();
    let x = hint.includes("left") ? canvas.width*.18 : hint.includes("right") ? canvas.width*.78 : canvas.width*(.35+(i%3)*.15);
    let y = hint.includes("background") ? canvas.height*.40 : canvas.height*.68;
    const scale = Math.min(canvas.width,canvas.height);
    if (/stairs|staircase|steps/.test(name)) drawStairs(x-scale*.12,y,scale*.24,scale*.20);
    else if (/door|gate/.test(name)) drawDoor(x-scale*.055,canvas.height*.29,scale*.11,scale*.39,/open/.test(name));
    else if (/table|desk/.test(name)) {ctx.fillStyle="#72533c";ctx.fillRect(x-scale*.12,y-scale*.06,scale*.24,scale*.035);ctx.fillRect(x-scale*.10,y-scale*.025,scale*.018,scale*.12);ctx.fillRect(x+scale*.08,y-scale*.025,scale*.018,scale*.12);}
    else if (/chair|sofa/.test(name)) {ctx.fillStyle="#80624c";ctx.fillRect(x-scale*.06,y-scale*.13,scale*.12,scale*.12);ctx.fillRect(x-scale*.06,y-scale*.02,scale*.12,scale*.025);}
    else if (/tree|bush/.test(name)) {ctx.fillStyle="#315c42";ctx.beginPath();ctx.arc(x,y-scale*.16,scale*.10,0,Math.PI*2);ctx.fill();ctx.fillStyle="#604a37";ctx.fillRect(x-scale*.015,y-scale*.08,scale*.03,scale*.12);}
    else if (/car|vehicle/.test(name)) {ctx.fillStyle="#7b5960";ctx.fillRect(x-scale*.14,y-scale*.10,scale*.28,scale*.09);ctx.fillStyle="#242a36";ctx.fillRect(x-scale*.08,y-scale*.15,scale*.16,scale*.06);[x-scale*.09,x+scale*.09].forEach(xx=>{ctx.fillStyle="#111";ctx.beginPath();ctx.arc(xx,y-scale*.01,scale*.035,0,Math.PI*2);ctx.fill();});}
    else if (/phone|book|bag|lamp|window|bed|cabinet|computer|bottle|cup/.test(name)) {ctx.fillStyle="#b6a27e";ctx.fillRect(x-scale*.035,y-scale*.11,scale*.07,scale*.10);ctx.strokeStyle="#302d36";ctx.lineWidth=3;ctx.strokeRect(x-scale*.035,y-scale*.11,scale*.07,scale*.10);}
    else {ctx.fillStyle="#8b806f";ctx.fillRect(x-scale*.045,y-scale*.10,scale*.09,scale*.10);ctx.strokeStyle="#c0b5a0";ctx.strokeRect(x-scale*.045,y-scale*.10,scale*.09,scale*.10);}
  }
  function drawCharacter(name, x, y, action, t, idx) {
    const s=Math.min(canvas.width,canvas.height), a=String(action||"").toLowerCase();
    let dx=0,dy=0;if(/run|walk|enter|climb/.test(a))dx=Math.sin(t*2+idx)*s*.035;if(/fall/.test(a))dy=s*.13*Math.min(1,t*1.5);if(/climb/.test(a))dy=-s*.10*Math.min(1,t);
    x+=dx;y+=dy;
    ctx.save();ctx.translate(x,y);ctx.fillStyle="#d6a47c";ctx.beginPath();ctx.arc(0,-s*.22,s*.045,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=idx%2?"#7c91ba":"#9278bd";ctx.lineWidth=s*.055;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(0,-s*.17);ctx.lineTo(0,-s*.045);ctx.stroke();
    const swing=Math.sin(t*7)*s*.025;ctx.beginPath();ctx.moveTo(0,-s*.14);ctx.lineTo(-s*.06-swing,-s*.07);ctx.moveTo(0,-s*.14);ctx.lineTo(s*.06+swing,-s*.07);ctx.moveTo(0,-s*.045);ctx.lineTo(-s*.045+swing,s*.04);ctx.moveTo(0,-s*.045);ctx.lineTo(s*.045-swing,s*.04);ctx.stroke();
    ctx.fillStyle="#f1e7dc";ctx.font=`${Math.max(13,s*.027)}px Arial`;ctx.textAlign="center";ctx.fillText(name||"Character",0,s*.10);ctx.restore();
  }
  function renderFrame(progress=0) {
    const scene=currentScene(), shot=currentShot(); if(!scene){ctx.fillStyle="#11131b";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#bfc0ca";ctx.textAlign="center";ctx.font="28px Arial";ctx.fillText("Analyze a story to build your shot plan",canvas.width/2,canvas.height/2);return;}
    drawEnvironment(scene,shot);
    const objects=getObjects(scene,shot);objects.forEach(drawProp);
    const acts=[...asArray(scene.actions),...asArray(shot.actions)].map(normalizeAction);
    const names=asArray(shot.characters?.length?shot.characters:scene.characters).map(c=>typeof c==="string"?c:c.name).filter(Boolean);
    const focus=shot.focus_character; if(focus&&!names.includes(focus))names.unshift(focus);
    (names.length?names:["Character"]).slice(0,5).forEach((name,i)=>{
      const action=acts.find(a=>!a.character||a.character===name)?.action_id||"idle";
      drawCharacter(name,canvas.width*(.34+i*.13),canvas.height*.72,action,progress,i);
    });
    // Shot slate
    ctx.fillStyle="rgba(7,9,15,.68)";ctx.fillRect(20,20,canvas.width-40,75);ctx.fillStyle="#fff";ctx.textAlign="left";ctx.font="bold 25px Arial";ctx.fillText(`SCENE ${scene.scene_number||state.sceneIndex+1}  /  SHOT ${shot?.shot_number||state.shotIndex+1}`,38,52);ctx.font="20px Arial";ctx.fillStyle="#d5d5df";ctx.fillText(shot?.description||scene.heading||scene.location||"Scene preview",38,80,canvas.width-76);
    if(shot?.camera_movement&&shot.camera_movement.toLowerCase()!=="static"){ctx.strokeStyle="#bba6ff";ctx.lineWidth=5;ctx.beginPath();const cx=canvas.width*.88,cy=canvas.height*.18;ctx.moveTo(cx-25,cy);ctx.lineTo(cx+25,cy);ctx.moveTo(cx+12,cy-13);ctx.lineTo(cx+25,cy);ctx.lineTo(cx+12,cy+13);ctx.stroke();}
  }
  function fillSelect(select, items, labelFn) { select.replaceChildren(); items.forEach((item,i)=>{const o=document.createElement("option");o.value=i;o.textContent=labelFn(item,i);select.appendChild(o);}); }
  function renderSelectors() {
    const scenes=state.analysis?.scenes||[];fillSelect(sceneSelect,scenes,(s,i)=>`Scene ${s.scene_number||i+1}: ${s.location||s.heading||"Untitled"}`);sceneSelect.value=state.sceneIndex;
    const shots=currentScene()?.shots||[];fillSelect(shotSelect,shots,(s,i)=>`Shot ${s.shot_number||i+1}: ${s.shot_type||"Shot"}`);shotSelect.value=state.shotIndex;
  }
  function field(label, value, onChange, options) {
    const wrap=document.createElement("div"), lab=text("label",label);wrap.appendChild(lab);let input;
    if(options){input=document.createElement("select");options.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;input.appendChild(o);});input.value=value||options[0];}
    else {input=document.createElement("input");input.type="text";input.value=value||"";}
    input.addEventListener("change",()=>onChange(input.value));wrap.appendChild(input);propertyPanel.appendChild(wrap);return input;
  }
  function renderProperties() {
    propertyPanel.replaceChildren();const scene=currentScene(),shot=currentShot();if(!scene||!shot){propertyPanel.appendChild(text("p","Analyze a story to inspect its shots.","empty-message"));return;}
    const save=(key,value)=>{shot[key]=value;renderFrame(state.playing?Math.min(1,(performance.now()-state.started)/state.duration):0);renderSelectors();};
    field("Shot type",shot.shot_type, v=>save("shot_type",v),["Establishing Shot","Wide Shot","Medium Shot","Close Up","Extreme Close Up","Over-the-Shoulder","Point of View","Insert Shot"]);
    field("Camera angle",shot.camera_angle,v=>save("camera_angle",v),["Eye Level","High Angle","Low Angle","Bird's-Eye View","Worm's-Eye View","Dutch Angle"]);
    field("Camera movement",shot.camera_movement,v=>save("camera_movement",v),["Static","Pan Left","Pan Right","Tilt Up","Tilt Down","Zoom In","Zoom Out","Tracking","Dolly In","Dolly Out"]);
    field("Location",scene.location,v=>{scene.location=v;save("environment_details",v);});
    field("Time",scene.time,v=>{scene.time=v;save("time",v);});
    field("Atmosphere",scene.atmosphere,v=>{scene.atmosphere=v;save("atmosphere",v);});
    const section=text("h4","CHARACTERS & ACTIONS");section.style.margin="18px 0 8px";propertyPanel.appendChild(section);
    asArray(shot.characters?.length?shot.characters:scene.characters).forEach(c=>propertyPanel.appendChild(text("p",typeof c==="string"?c:c.name)));
    [...asArray(shot.actions),...asArray(scene.actions)].forEach(a=>propertyPanel.appendChild(text("p",`• ${normalizeAction(a).description}`)));
    const objects=getObjects(scene,shot);const h=text("h4","VISIBLE OBJECTS");h.style.margin="14px 0 8px";propertyPanel.appendChild(h);objects.forEach(o=>propertyPanel.appendChild(text("p",`• ${o.name}`)));
  }
  function selectShot(si, qi=0) { state.sceneIndex=Math.max(0,Math.min(si,(state.analysis?.scenes.length||1)-1));state.shotIndex=Math.max(0,Math.min(qi,(currentScene()?.shots?.length||1)-1));stopPlayback();renderSelectors();renderProperties();renderFrame(); }
  function renderAnalysis() {
    analysisPanel.replaceChildren();analysisPanel.style.display="block";
    analysisPanel.appendChild(text("h2",state.analysis.title||"STORY BREAKDOWN"));if(state.analysis.logline)analysisPanel.appendChild(text("p",state.analysis.logline));
    if (state.analysis.formatted_screenplay) { const formatted = document.createElement("details"); const summary = text("summary", "View formatted screenplay"); const pre = text("pre", state.analysis.formatted_screenplay); pre.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;background:#222330;padding:14px;border-radius:8px;margin-top:10px;line-height:1.6;"; formatted.append(summary, pre); analysisPanel.appendChild(formatted); }
    const chars=asArray(state.analysis.characters);if(chars.length){analysisPanel.appendChild(text("h3","CHARACTER BREAKDOWN"));chars.forEach(c=>analysisPanel.appendChild(text("p",`${c.name||"Character"} — ${c.role||c.description||""}`)));}
    const h=text("h3","SCENE-BY-SCENE SHOT LIST");h.style.marginTop="20px";analysisPanel.appendChild(h);
    state.analysis.scenes.forEach((scene,si)=>{const card=document.createElement("article");card.className="analysis-card";const head=text("h3",`Scene ${scene.scene_number||si+1}: ${scene.location||scene.heading||"Untitled"}`);card.appendChild(head);card.appendChild(text("p",`${scene.heading||""}  •  ${scene.time||"Time unspecified"}  •  ${scene.atmosphere||""}`));asArray(scene.actions).forEach(a=>card.appendChild(text("p",`Action: ${normalizeAction(a).description}`)));asArray(scene.dialogue).forEach(d=>card.appendChild(text("p",`Dialogue — ${d.speaker||"Character"}: ${d.text||d.dialogue||d}`)));
      asArray(scene.shots).forEach((shot,qi)=>{const b=document.createElement("button");b.className="shot-row";b.type="button";b.textContent=`Shot ${shot.shot_number||qi+1} · ${shot.shot_type||"Shot"} · ${shot.camera_angle||"Eye level"} — ${shot.description||""}`;b.addEventListener("click",()=>selectShot(si,qi));card.appendChild(b);});analysisPanel.appendChild(card);});
  }
  async function analyze() {
    const screenplay=scriptInput.value.trim();if(!screenplay){alert("Enter a story or screenplay first.");return;}
    generateBtn.disabled=true;generateBtn.textContent="ANALYZING…";setStatus("GEMINI IS ANALYZING YOUR STORY…");
    try{const response=await fetch(`${API_URL}/analyze`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({screenplay,show_subtitles:true})});let result;try{result=await response.json();}catch{throw new Error("Backend returned an unreadable response.");}if(!response.ok)throw new Error(result.detail||`Request failed (${response.status})`);if(!Array.isArray(result.analysis?.scenes)||!result.analysis.scenes.length)throw new Error("No scenes were returned. Try a more detailed story.");
      state.analysis=result.analysis;state.sceneIndex=0;state.shotIndex=0;state.characters=asArray(result.analysis.characters);state.analysis.scenes.forEach(s=>{if(!Array.isArray(s.shots)||!s.shots.length)s.shots=[{shot_number:1,shot_type:"Wide Shot",camera_angle:"Eye Level",camera_movement:"Static",description:s.heading||s.location||"Scene overview",characters:s.characters||[],objects:s.objects||[],actions:s.actions||[],environment_type:s.environment_type||"other"}];});renderAnalysis();renderSelectors();renderProperties();renderFrame();setStatus(`ANALYSIS COMPLETE · ${state.analysis.scenes.length} SCENES`);
    }catch(e){console.error(e);setStatus("ANALYSIS FAILED");analysisPanel.style.display="block";analysisPanel.replaceChildren(text("p",e.message));}finally{generateBtn.disabled=false;generateBtn.textContent="✦ Analyze Story";}
  }
  function animate(now){if(!state.playing)return;const p=Math.min(1,(now-state.started)/state.duration);renderFrame(p);if(p>=1){stopPlayback();setStatus("SHOT PREVIEW COMPLETE");return;}state.raf=requestAnimationFrame(animate);}
  function play(){if(!currentScene())return;stopPlayback();state.duration=Math.max(2500,Number(currentShot()?.duration_seconds||5)*1000);state.started=performance.now();state.playing=true;$("playBtn").textContent="Ⅱ Pause";state.raf=requestAnimationFrame(animate);setStatus("PLAYING 2D SHOT PREVIEW");}
  function record(){if(!canvas.captureStream||!window.MediaRecorder){alert("Video recording is not supported by this browser. Try the latest Chrome or Edge.");return;}if(!currentScene()){alert("Analyze a story before exporting.");return;}stopPlayback();const stream=canvas.captureStream(30);let mime="video/webm;codecs=vp9";if(!MediaRecorder.isTypeSupported(mime))mime="video/webm";try{state.chunks=[];state.recorder=new MediaRecorder(stream,{mimeType:mime});state.recorder.ondataavailable=e=>{if(e.data.size)state.chunks.push(e.data);};state.recorder.onstop=()=>{const blob=new Blob(state.chunks,{type:"video/webm"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`directorai-scene-${state.sceneIndex+1}-shot-${state.shotIndex+1}.webm`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);stream.getTracks().forEach(t=>t.stop());setStatus("PREVIEW VIDEO DOWNLOADED");};state.recorder.start();play();setTimeout(()=>{if(state.recorder?.state==="recording"){stopPlayback();state.recorder.stop();}},Math.min(15000,state.duration));}catch(e){console.error(e);alert(`Could not export preview: ${e.message}`);}}

  generateBtn.addEventListener("click",analyze);scriptInput.addEventListener("input",updateWordCount);
  clearBtn.addEventListener("click",()=>{scriptInput.value="";updateWordCount();analysisPanel.replaceChildren();analysisPanel.style.display="none";state.analysis=null;renderProperties();renderFrame();setStatus("READY · ENTER A STORY TO BEGIN");});
  sceneSelect.addEventListener("change",()=>selectShot(Number(sceneSelect.value),0));shotSelect.addEventListener("change",()=>selectShot(state.sceneIndex,Number(shotSelect.value)));
  $("playBtn").addEventListener("click",()=>state.playing?stopPlayback():play());$("resetBtn").addEventListener("click",()=>{stopPlayback();renderFrame();setStatus("PREVIEW RESET");});$("downloadBtn").addEventListener("click",record);
  $("addCharacterBtn").addEventListener("click",()=>$("characterModal").classList.remove("hidden"));$("cancelCharacter").addEventListener("click",()=>{$("characterModal").classList.add("hidden");$("characterForm").reset();});
  $("characterForm").addEventListener("submit",e=>{e.preventDefault();const c={name:$("characterName").value.trim(),role:$("characterRole").value.trim(),description:$("characterDescription").value.trim(),appearance:$("characterAppearance").value.trim()};if(!c.name)return;state.characters.push(c);if(state.analysis){state.analysis.characters=state.characters;currentScene().characters=[...new Set([...asArray(currentScene().characters),c.name])];renderAnalysis();renderProperties();renderFrame();}const item=text("p",`${c.name} · ${c.role}`);$("characterList").appendChild(item);$("characterModal").classList.add("hidden");$("characterForm").reset();});
  $("resolutionSelect").addEventListener("change",()=>{const [w,h]=$("resolutionSelect").value.split("x").map(Number);canvas.width=w;canvas.height=h;$("resolutionLabel").textContent=`${w} × ${h}`;renderFrame();});
  const logout=$("logoutBtn");logout?.addEventListener("click",async()=>{try{await window.logoutUser?.();}catch(e){console.error(e);alert("Logout failed. Check your Supabase configuration.");}});
  updateWordCount();renderFrame();renderProperties();
})();
