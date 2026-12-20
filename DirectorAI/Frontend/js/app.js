/* DirectorAI — screenplay analysis workspace (no animation engine) */
(() => {
  "use strict";
  const API_URL = window.DIRECTORAI_API_URL || "https://directorai-backend.onrender.com";
  const $ = (id) => document.getElementById(id);
  const scriptInput=$("scriptInput"), generateBtn=$("generateBtn"), clearBtn=$("clearBtn");
  const status=$("sceneStatus"), analysisPanel=$("analysisPanel");
  const sceneSelect=$("sceneSelect"), shotSelect=$("shotSelect"), propertyPanel=$("dynamicProperties");
  const state={analysis:null,sceneIndex:0,shotIndex:0,characters:[]};
  const arr=v=>Array.isArray(v)?v:(v?[v]:[]);
  const scene=()=>state.analysis?.scenes?.[state.sceneIndex]||null;
  const shot=()=>scene()?.shots?.[state.shotIndex]||null;
  const node=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value??"";if(cls)e.className=cls;return e;};
  function setStatus(v){status.textContent=v;}
  function updateWordCount(){const v=scriptInput.value.trim();$("wordCount").textContent=(v?v.split(/\s+/).length:0)+" words";}
  function fillSelect(el,items,label){el.replaceChildren();items.forEach((v,i)=>{const o=document.createElement("option");o.value=i;o.textContent=label(v,i);el.append(o);});}
  function renderSelectors(){
    fillSelect(sceneSelect,state.analysis?.scenes||[],(s,i)=>`Scene ${s.scene_number||i+1}: ${s.location||s.heading||"Untitled"}`);
    sceneSelect.value=state.sceneIndex;
    fillSelect(shotSelect,scene()?.shots||[],(s,i)=>`Shot ${s.shot_number||i+1}: ${s.shot_type||"Shot"}`);
    shotSelect.value=state.shotIndex;
  }
  function addField(label,value,options,onChange){
    const wrap=document.createElement("div"),lab=node("label",label);wrap.append(lab);
    const input=options?document.createElement("select"):document.createElement("input");
    if(options)options.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;input.append(o);});
    else input.type="text";
    input.value=value|| (options?.[0]||"");
    input.addEventListener("change",()=>onChange(input.value));wrap.append(input);propertyPanel.append(wrap);
  }
  function renderProperties(){
    propertyPanel.replaceChildren();const s=scene(),q=shot();
    if(!s||!q){propertyPanel.append(node("p","Analyze a story to inspect its shots.","empty-message"));return;}
    addField("Shot type",q.shot_type,["Establishing Shot","Wide Shot","Medium Shot","Close Up","Extreme Close Up","Over-the-Shoulder","Point of View","Insert Shot"],v=>q.shot_type=v);
    addField("Camera angle",q.camera_angle,["Eye Level","High Angle","Low Angle","Bird's-Eye View","Worm's-Eye View","Dutch Angle"],v=>q.camera_angle=v);
    addField("Camera movement",q.camera_movement,["Static","Pan Left","Pan Right","Tilt Up","Tilt Down","Zoom In","Zoom Out","Tracking","Dolly In","Dolly Out"],v=>q.camera_movement=v);
    addField("Location",s.location,null,v=>s.location=v);
    addField("Time",s.time,null,v=>s.time=v);
    addField("Atmosphere",s.atmosphere,null,v=>s.atmosphere=v);
    propertyPanel.append(node("h4","CHARACTERS & ACTIONS"));
    arr(q.characters?.length?q.characters:s.characters).forEach(c=>propertyPanel.append(node("p",typeof c==="string"?c:c.name)));
    [...arr(q.actions),...arr(s.actions)].forEach(a=>propertyPanel.append(node("p","• "+(a.description||a.action||a))));
    propertyPanel.append(node("h4","VISIBLE OBJECTS"));
    [...arr(s.objects),...arr(q.objects)].forEach(o=>propertyPanel.append(node("p","• "+(typeof o==="string"?o:o.name||"Object"))));
  }
  function selectShot(si,qi=0){
    state.sceneIndex=Math.max(0,Math.min(si,(state.analysis?.scenes.length||1)-1));
    state.shotIndex=Math.max(0,Math.min(qi,(scene()?.shots?.length||1)-1));
    renderSelectors();renderProperties();renderAnalysis();
  }
  function renderAnalysis(){
    analysisPanel.replaceChildren();analysisPanel.style.display="block";
    analysisPanel.append(node("h2",state.analysis.title||"STORY BREAKDOWN"));
    if(state.analysis.logline)analysisPanel.append(node("p",state.analysis.logline));
    if(state.analysis.formatted_screenplay){
      const d=document.createElement("details");d.append(node("summary","View formatted screenplay"));
      const pre=node("pre",state.analysis.formatted_screenplay);pre.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;background:#222330;padding:14px;border-radius:8px;margin-top:10px;line-height:1.6";d.append(pre);analysisPanel.append(d);
    }
    const chars=arr(state.analysis.characters);
    if(chars.length){analysisPanel.append(node("h3","CHARACTER BREAKDOWN"));chars.forEach(c=>analysisPanel.append(node("p",`${c.name||"Character"} — ${c.role||c.description||""}`)));}
    analysisPanel.append(node("h3","SCENE-BY-SCENE SHOT LIST"));
    state.analysis.scenes.forEach((s,si)=>{
      const card=document.createElement("article");card.className="analysis-card";
      card.append(node("h3",`Scene ${s.scene_number||si+1}: ${s.location||s.heading||"Untitled"}`));
      card.append(node("p",[`${s.heading||""}`,s.time||"Time unspecified",s.atmosphere||""].filter(Boolean).join(" • ")));
      arr(s.actions).forEach(a=>card.append(node("p","Action: "+(a.description||a.action||a))));
      arr(s.dialogue).forEach(d=>card.append(node("p",`Dialogue — ${d.speaker||"Character"}: ${d.text||d.dialogue||d}`)));
      arr(s.shots).forEach((q,qi)=>{const b=node("button",`Shot ${q.shot_number||qi+1} · ${q.shot_type||"Shot"} · ${q.camera_angle||"Eye level"} — ${q.description||""}`,"shot-row");b.type="button";b.addEventListener("click",()=>selectShot(si,qi));card.append(b);});
      analysisPanel.append(card);
    });
  }
  async function analyze(){
    const screenplay=scriptInput.value.trim();if(!screenplay){alert("Enter a story or screenplay first.");return;}
    generateBtn.disabled=true;generateBtn.textContent="ANALYZING…";setStatus("GEMINI IS ANALYZING YOUR STORY…");
    try{
      const sessionResult=await window.supabaseClient.auth.getSession();
      if(sessionResult.error||!sessionResult.data.session){window.location.replace("login.html");return;}
      const response=await fetch(`${API_URL}/analyze`,{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${sessionResult.data.session.access_token}`},body:JSON.stringify({screenplay,show_subtitles:true})});
      const result=await response.json();if(!response.ok)throw new Error(result.detail||`Request failed (${response.status})`);
      if(!Array.isArray(result.analysis?.scenes)||!result.analysis.scenes.length)throw new Error("No scenes were returned. Try a more detailed story.");
      state.analysis=result.analysis;state.sceneIndex=0;state.shotIndex=0;state.characters=arr(result.analysis.characters);
      state.analysis.scenes.forEach(s=>{if(!Array.isArray(s.shots)||!s.shots.length)s.shots=[{shot_number:1,shot_type:"Wide Shot",camera_angle:"Eye Level",camera_movement:"Static",description:s.heading||s.location||"Scene overview",characters:s.characters||[],objects:s.objects||[],actions:s.actions||[]}];});
      renderAnalysis();renderSelectors();renderProperties();setStatus(`ANALYSIS COMPLETE · ${state.analysis.scenes.length} SCENES`);
    }catch(e){console.error(e);setStatus("ANALYSIS FAILED");analysisPanel.style.display="block";analysisPanel.replaceChildren(node("p",e.message));}
    finally{generateBtn.disabled=false;generateBtn.textContent="✦ Analyze Story";}
  }
  generateBtn.addEventListener("click",analyze);scriptInput.addEventListener("input",updateWordCount);
  clearBtn.addEventListener("click",()=>{scriptInput.value="";updateWordCount();analysisPanel.replaceChildren();analysisPanel.style.display="none";state.analysis=null;state.sceneIndex=0;state.shotIndex=0;renderSelectors();renderProperties();setStatus("READY · ENTER A STORY TO BEGIN");});
  sceneSelect.addEventListener("change",()=>selectShot(Number(sceneSelect.value),0));
  shotSelect.addEventListener("change",()=>selectShot(state.sceneIndex,Number(shotSelect.value)));
  $("addCharacterBtn").addEventListener("click",()=>$("characterModal").classList.remove("hidden"));
  $("cancelCharacter").addEventListener("click",()=>{$("characterModal").classList.add("hidden");$("characterForm").reset();});
  $("characterForm").addEventListener("submit",e=>{
    e.preventDefault();const c={name:$("characterName").value.trim(),role:$("characterRole").value.trim(),description:$("characterDescription").value.trim(),appearance:$("characterAppearance").value.trim()};
    if(!c.name)return;state.characters.push(c);
    if(state.analysis){state.analysis.characters=state.characters;const s=scene();s.characters=[...new Set([...arr(s.characters),c.name])];renderAnalysis();renderProperties();}
    $("characterList").append(node("p",`${c.name} · ${c.role}`));$("characterModal").classList.add("hidden");$("characterForm").reset();
  });
  $("logoutBtn").addEventListener("click",async()=>{try{await window.logoutUser();}catch(e){console.error(e);alert("Logout failed: "+e.message);}});
  updateWordCount();renderProperties();
})();
