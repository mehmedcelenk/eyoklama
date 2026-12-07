const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/pdf-day-DoK8v4ay.js","assets/pdf-class-OZIr6Rcf.js","assets/pdfmake-BlyLMsDL.js","assets/_commonjsHelpers-Cpj98o6Y.js","assets/vfs_fonts-B_0d9rms.js"])))=>i.map(i=>d[i]);
(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))a(r);new MutationObserver(r=>{for(const n of r)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&a(o)}).observe(document,{childList:!0,subtree:!0});function s(r){const n={};return r.integrity&&(n.integrity=r.integrity),r.referrerPolicy&&(n.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?n.credentials="include":r.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function a(r){if(r.ep)return;r.ep=!0;const n=s(r);fetch(r.href,n)}})();const K={ACTIVE_NOTEBOOK_ID:"eyoklama_v4_active_notebook_id",CONNECTED_NOTEBOOKS:"eyoklama_v4_connected_notebooks",STARRED_GROUPS:"eyoklama_v4_starred_groups",RECENT_SAVE_TIMESTAMPS:"eyoklama_v4_recent_save_ts",OFFLINE_QUEUE:"eyoklama_v4_offline_queue"};function Ra(){if(typeof localStorage>"u")return[];try{const e=localStorage.getItem(K.CONNECTED_NOTEBOOKS);return e?JSON.parse(e):[]}catch{return[]}}function q(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(K.CONNECTED_NOTEBOOKS,JSON.stringify(e))}catch{}}function Aa(){if(typeof localStorage>"u")return"";try{return localStorage.getItem(K.ACTIVE_NOTEBOOK_ID)||""}catch{return""}}function Ze(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(K.ACTIVE_NOTEBOOK_ID,e)}catch{}}function Ma(){if(typeof localStorage>"u")return[];try{const e=localStorage.getItem(K.STARRED_GROUPS);return e?JSON.parse(e):[]}catch{return[]}}function Ba(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(K.STARRED_GROUPS,JSON.stringify(e))}catch{}}function Pt(){if(typeof localStorage>"u")return{};try{const e=localStorage.getItem(K.RECENT_SAVE_TIMESTAMPS);return e?JSON.parse(e):{}}catch{return{}}}function xa(e,t=Date.now()){if(!(typeof localStorage>"u"))try{const s=Pt();s[e]=t,localStorage.setItem(K.RECENT_SAVE_TIMESTAMPS,JSON.stringify(s))}catch{}}function Ge(){if(typeof localStorage>"u")return[];try{const e=localStorage.getItem(K.OFFLINE_QUEUE);return e?JSON.parse(e):[]}catch{return[]}}function Lt(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(K.OFFLINE_QUEUE,JSON.stringify(e))}catch{}}function ut(e){const t=Ge().filter(s=>s.id!==e.id);t.push(e),Lt(t)}function Da(e){const t=Ge().filter(s=>s.id!==e);Lt(t)}function Ga(){return{session:{isAuthenticated:!1,displayName:"",email:"",accessToken:"",currentTab:"classes"},classes:{notebooks:Ra(),activeNotebookId:Aa(),groups:[],starredIds:Ma(),lists:[],isLoading:!1},history:{records:[],groupingMode:"day",groupIndex:{},sessionDetailsCache:{},showArchived:!1}}}let L=Ga();const Pa=new Set;function pt(){return L}function _t(e){const t=typeof e=="function"?e(L):e;L={...L,session:t.session?{...L.session,...t.session}:L.session,classes:t.classes?{...L.classes,...t.classes}:L.classes,history:t.history?{...L.history,...t.history}:L.history},Pa.forEach(s=>{try{s(L)}catch(a){console.error("[Store] Listener error:",a)}})}const La=e=>typeof document<"u"?document.getElementById(e):null;let qe=null;function Ht(e){qe=e}function _a(e){_t({session:{currentTab:e}}),!(typeof document>"u")&&(document.querySelectorAll(".page").forEach(t=>t.classList.add("hidden")),La(`${e}Page`)?.classList.remove("hidden"),typeof window<"u"&&window.scrollTo(0,0),qe&&qe(e))}const Ha={navigate:_a,setRouteRenderer:Ht};let Ke;function w(e,t){if(typeof document>"u")return;const s=document.getElementById("toast");s&&(s.textContent=e,s.classList.remove("hidden"),s.classList.remove("error"),Ke&&clearTimeout(Ke),Ke=setTimeout(()=>{s.classList.add("hidden")},3e3))}const Oa=["openid","email","profile","https://www.googleapis.com/auth/drive.file"];function Ot(){const e="363281505161-loudnab4c0dupf8gil977ul10m1co6hq.apps.googleusercontent.com";if(e.startsWith("your-"))return Promise.reject(new Error("Google giriş ayarı eksik."));const t=window.google?.accounts.oauth2;return t?new Promise((s,a)=>{try{t.initTokenClient({client_id:e,scope:Oa.join(" "),callback:n=>{const i=new Set((n.scope||"").split(" ")).has("https://www.googleapis.com/auth/drive.file");if(n.error||!n.access_token||!i){a(new Error("Giriş tamamlanamadı. İstenen izinleri onaylayıp tekrar deneyin."));return}s(n.access_token)},error_callback:n=>{if(n?.type==="popup_failed_to_open"){a(new Error("Giriş penceresi açılamadı. Tarayıcı açılır pencere (popup) engelini kapatıp tekrar deneyin."));return}if(n?.type==="popup_closed"){a(new Error("Google giriş penceresi kapatıldı. Devam etmek için tekrar deneyin."));return}a(new Error("Google giriş penceresi açılamadı veya kapatıldı."))}}).requestAccessToken()}catch{a(new Error("Google girişi başlatılamadı. Tekrar deneyin."))}}):Promise.reject(new Error("Google giriş servisi yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin."))}async function Ka(e){const t=await fetch("https://www.googleapis.com/oauth2/v3/userinfo",{headers:{Authorization:`Bearer ${e}`}});if(!t.ok)throw new Error("Google kullanıcı profili alınamadı. Hesap erişimini kontrol edin.");const s=await t.json(),a=s.sub||s.id;if(!a)throw new Error("Google kullanıcı kimliği alınamadı.");return{userId:a,displayName:s.name||"",email:s.email||"",accessToken:e}}const mt=e=>typeof document<"u"?document.getElementById(e):null;async function Ya(e){typeof window<"u"&&!window.confirm("Çıkış yapılsın mı?")||(e.setState({session:{isAuthenticated:!1,userId:void 0,displayName:"",email:"",accessToken:"",currentTab:"classes"},classes:{lists:[],isLoading:!1,loadError:void 0},history:{records:[],sessionDetailsCache:{},groupIndex:{}}}),typeof document<"u"&&(mt("appView")?.classList.add("hidden"),mt("loginView")?.classList.remove("hidden")),w("Çıkış yapıldı."))}let ge=null,ft=!1;function za(){if(typeof window>"u")return!1;const e=window.navigator,t=typeof window.matchMedia=="function"?window.matchMedia("(display-mode: standalone)").matches:!1;return!!e.standalone||t}function Fa(){if(typeof navigator>"u")return!1;const e=navigator.userAgent||"",t=navigator.platform||"",s=navigator.maxTouchPoints||0;return/iPhone|iPad|iPod/i.test(e)||t==="MacIntel"&&s>1}function yt(){if(typeof document>"u")return;const e=document.getElementById("pwaInstallWrap");e&&(za()?e.classList.add("hidden"):e.classList.remove("hidden"))}function Ua(){typeof window>"u"||(yt(),!ft&&(ft=!0,window.addEventListener("beforeinstallprompt",e=>{e.preventDefault(),ge=e,yt()}),window.addEventListener("appinstalled",()=>{ge=null;const e=document.getElementById("pwaInstallWrap"),t=document.getElementById("pwaIosGuide");e?.classList.add("hidden"),t?.classList.add("hidden")})))}async function ja(){if(typeof document>"u")return;const e=document.getElementById("pwaIosGuide");if(ge&&!Fa()){const t=ge;ge=null;try{await t.prompt(),(await t.userChoice).outcome==="accepted"&&document.getElementById("pwaInstallWrap")?.classList.add("hidden");return}catch{}}e?.classList.toggle("hidden")}const me=e=>typeof document<"u"?document.getElementById(e):null;function Va(){me("loginMsg")?.classList.add("hidden"),Ua()}async function qa(e){const t=me("googleLoginBtn"),s=me("loginMsg");if(!t?.disabled){t&&(t.disabled=!0),s?.classList.add("hidden");try{const a=await Ot(),r=await Ka(a);e.setState({session:{...r,isAuthenticated:!0}}),me("loginView")?.classList.add("hidden"),me("appView")?.classList.remove("hidden"),w("Giriş yapıldı."),e.navigate("classes")}catch(a){s&&(s.textContent=a instanceof Error?a.message:"Giriş yapılamadı. Tekrar deneyin.",s.classList.remove("hidden"))}finally{t&&(t.disabled=!1)}}}const Ye="application/vnd.google-apps.spreadsheet",Kt="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";let J=null;function Wa(){return typeof window>"u"?Promise.reject(new Error("Tarayıcı ortamı bulunamadı.")):window.google?.picker?Promise.resolve():J||(J=new Promise((e,t)=>{const s=()=>{if(window.google?.picker){e();return}if(!window.gapi?.load){J=null,t(new Error("Google Picker servisi başlatılamadı."));return}window.gapi.load("picker",()=>{window.google?.picker?e():(J=null,t(new Error("Google Picker modülü yüklenemedi.")))})};if(window.gapi?.load){s();return}const a=document.createElement("script");a.src="https://apis.google.com/js/api.js",a.async=!0,a.addEventListener("load",s),a.addEventListener("error",()=>{J=null,t(new Error("Google Picker betiği yüklenemedi. İnternet bağlantınızı kontrol edin."))}),document.head.appendChild(a)}),J)}async function Qe(e,t){const s="AIzaSyDXfJ4BPzmUqBDykwIxnkhZzWpqE0OLMB8",a="363281505161";if(s.startsWith("your-")||!a||a.startsWith("your-"))throw new Error("Google Picker ayarları (VITE_GOOGLE_API_KEY / VITE_GOOGLE_APP_ID) eksik.");await Wa();const r=window.google?.picker;if(!r)throw new Error("Google Picker hazır değil.");return new Promise((n,o)=>{try{const i=new r.DocsView(r.ViewId.SPREADSHEETS);r.DocsViewMode?.LIST&&typeof i.setMode=="function"&&i.setMode(r.DocsViewMode.LIST),t==="connect-notebook"?(i.setMimeTypes(Ye),i.setOwnedByMe(!1),i.setQuery("eYoklama")):i.setMimeTypes(`${Ye},${Kt}`),new r.PickerBuilder().setOAuthToken(e).setDeveloperKey(s).setAppId(a).setLocale("tr").setTitle(t==="connect-notebook"?"Paylaşılan eYoklama Defterini Seçin":"Kaynak Google E-Tablosunu Seçin").addView(i).setCallback(d=>{if(d.action===r.Action.PICKED){const c=d.docs?.[0];if(!c?.id){n(null);return}const u=c.mimeType||Ye;n({id:c.id,name:c.name||"Adsız E-Tablo",mimeType:u})}else d.action===r.Action.CANCEL&&n(null)}).build().setVisible(!0)}catch{o(new Error("Google dosya seçici açılamadı."))}})}const U="https://www.googleapis.com/drive/v3/files";function j(e,t=!1){const s={Authorization:`Bearer ${e}`};return t&&(s["Content-Type"]="application/json"),s}function Yt(e){if(!e.id)throw new Error("Google Drive dosya kimliği eksik.");return{fileId:e.id,name:e.name||"eYoklama Defteri",ownedByMe:!!e.ownedByMe,canEdit:e.capabilities?.canEdit??!!e.ownedByMe}}async function Ja(e){const t=new URL(U);t.searchParams.set("q","trashed = false and mimeType = 'application/vnd.google-apps.spreadsheet' and appProperties has { key='eyoklama' and value='true' }"),t.searchParams.set("fields","files(id,name,ownedByMe,capabilities(canEdit),appProperties)"),t.searchParams.set("orderBy","modifiedTime desc"),t.searchParams.set("pageSize","50");const s=await fetch(t.toString(),{headers:j(e)});if(!s.ok)throw new Error("Yoklama defterleri Google Drive üzerinden listelenemedi.");return((await s.json()).files||[]).filter(r=>!!r.id).map(Yt)}async function Za(e,t){const s=new URL(`${U}/${encodeURIComponent(t)}`);s.searchParams.set("fields","id,name,ownedByMe,capabilities(canEdit),appProperties");const a=await fetch(s.toString(),{headers:j(e)});if(!a.ok)throw new Error("Seçilen yoklama defterinin bilgilerine erişilemedi.");const r=await a.json();return Yt(r)}async function zt(e,t){const s=`${U}/${encodeURIComponent(t)}`;if(!(await fetch(s,{method:"PATCH",headers:j(e,!0),body:JSON.stringify({appProperties:{eyoklama:"true"}})})).ok)throw new Error("Yoklama defteri Drive etiketi (appProperties) güncellenemedi.")}async function Xe(e,t,s,a){const r=s.trim();if(!r||!r.includes("@"))throw new Error("Geçerli bir e-posta adresi girin.");const n=new URL(`${U}/${encodeURIComponent(t)}/permissions`);n.searchParams.set("fields","id,emailAddress,displayName,role"),n.searchParams.set("sendNotificationEmail","true");const o=await fetch(n.toString(),{method:"POST",headers:j(e,!0),body:JSON.stringify({type:"user",role:a,emailAddress:r})});if(!o.ok)throw new Error(`${r} adresine paylaşım yetkisi verilemedi.`);const i=await o.json();return{id:i.id||"",emailAddress:i.emailAddress||r,displayName:i.displayName,role:i.role||a}}async function Qa(e,t){const s=new URL(`${U}/${encodeURIComponent(t)}/permissions`);s.searchParams.set("fields","permissions(id,emailAddress,displayName,role)");const a=await fetch(s.toString(),{headers:j(e)});if(!a.ok)throw new Error("Paylaşım listesi alınamadı.");return((await a.json()).permissions||[]).filter(n=>!!n.id).map(n=>({id:n.id,emailAddress:n.emailAddress||"",displayName:n.displayName,role:n.role||"reader"}))}async function Xa(e,t,s){const a=`${U}/${encodeURIComponent(t)}/permissions/${encodeURIComponent(s)}`;if(!(await fetch(a,{method:"DELETE",headers:j(e)})).ok)throw new Error("Kullanıcının dosyaya erişimi kaldırılamadı.")}async function Ft(e,t,s="Kaynak.xlsx"){const a=new URL(`${U}/${encodeURIComponent(t)}/copy`);a.searchParams.set("fields","id");const r=await fetch(a.toString(),{method:"POST",headers:j(e,!0),body:JSON.stringify({name:`_eYoklama_Gecici_Okuma_${s}`,mimeType:"application/vnd.google-apps.spreadsheet"})});if(!r.ok)throw new Error("Excel (.xlsx) dosyası geçici Google E-Tablosuna dönüştürülemedi.");const n=await r.json();if(!n.id)throw new Error("Geçici dönüştürülen Google E-Tablosunun kimliği alınamadı.");return n.id}async function Ut(e,t){const s=`${U}/${encodeURIComponent(t)}`;await fetch(s,{method:"DELETE",headers:j(e)}).catch(()=>{})}async function es(e,t){const s=`${U}/${encodeURIComponent(t)}`;if(!(await fetch(s,{method:"PATCH",headers:j(e,!0),body:JSON.stringify({trashed:!0})})).ok)throw new Error("Dosya Google Drive çöp kutusuna taşınamadı.")}async function Ee(e,t,s,a){if(!(s==="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"||s?.toLowerCase().endsWith(".sheet")))return await a(t);const n=await Ft(e,t);try{return await a(n)}finally{await Ut(e,n)}}const M="https://sheets.googleapis.com/v4/spreadsheets",le="Öğrenci Özeti",ae="_eYoklamaMeta",jt="yoklamaId",se=26;function z(e){return e.replace(/'/g,"''")}function H(e){let t=e,s="";for(;t>=0;)s=String.fromCharCode(t%26+65)+s,t=Math.floor(t/26)-1;return s}function ze(e,t){return e.length?`=${e.map(({tabName:a,rowNumber:r})=>`COUNTIF('${z(a)}'!D${r}:${r}; "${t}")`).join(" + ")}`:"=0"}function Vt(e,t,s,a=1e3){const r={sheetId:e,startRowIndex:1,endRowIndex:a,startColumnIndex:t,endColumnIndex:s},n=(o,i,l,d)=>({addConditionalFormatRule:{rule:{ranges:[r],booleanRule:{condition:{type:"TEXT_EQ",values:[{userEnteredValue:o}]},format:{backgroundColor:i,textFormat:{bold:!0,foregroundColor:l}}}},index:d}});return[{setDataValidation:{range:r,rule:{condition:{type:"ONE_OF_LIST",values:[{userEnteredValue:"+"},{userEnteredValue:"-"},{userEnteredValue:"i"}]},strict:!0,showCustomUi:!0}}},n("+",{red:.85,green:.96,blue:.88},{red:.08,green:.45,blue:.18},0),n("-",{red:.99,green:.88,blue:.88},{red:.65,green:.11,blue:.11},1),n("i",{red:1,green:.94,blue:.82},{red:.62,green:.36,blue:.04},2)]}function qt(e,t,s){const a=Math.max(s+200,1e3);return[{createDeveloperMetadata:{developerMetadata:{metadataKey:jt,metadataValue:t,location:{sheetId:e},visibility:"DOCUMENT"}}},{updateDimensionProperties:{range:{sheetId:e,dimension:"COLUMNS",startIndex:0,endIndex:1},properties:{hiddenByUser:!0},fields:"hiddenByUser"}},{updateDimensionProperties:{range:{sheetId:e,dimension:"COLUMNS",startIndex:2,endIndex:3},properties:{hiddenByUser:!0},fields:"hiddenByUser"}},{addProtectedRange:{protectedRange:{range:{sheetId:e,startColumnIndex:0,endColumnIndex:3},description:"eYoklama Kimlik ve Durum Sütunları (Korumalı)",warningOnly:!1}}},{addConditionalFormatRule:{rule:{ranges:[{sheetId:e,startRowIndex:1,endRowIndex:a,startColumnIndex:0,endColumnIndex:se}],booleanRule:{condition:{type:"CUSTOM_FORMULA",values:[{userEnteredValue:'=$C2="pasif"'}]},format:{textFormat:{foregroundColor:{red:.58,green:.62,blue:.68},italic:!0}}}},index:0}},...Vt(e,3,se,a)]}function Wt(e){const t=["ÖğrenciNo","İsim","Güncel Grup","Toplam Var (+)","Toplam Yok (-)","Toplam İzinli (i)"],s=new Map;for(const r of e)r.students.forEach((n,o)=>{const i=o+2,l=s.get(n.studentNo);l?(l.occurrences.push({tabName:r.name,rowNumber:i}),n.status==="aktif"&&(l.currentGroup=r.name,l.fullName=n.fullName)):s.set(n.studentNo,{studentNo:n.studentNo,fullName:n.fullName,currentGroup:r.name,occurrences:[{tabName:r.name,rowNumber:i}]})});const a=[t];for(const r of s.values())a.push([r.studentNo,r.fullName,r.currentGroup,ze(r.occurrences,"+"),ze(r.occurrences,"-"),ze(r.occurrences,"i")]);return a}async function ts(e,t){const s=t.notebookName.trim().startsWith("eYoklama —")?t.notebookName.trim():`eYoklama — ${t.notebookName.trim()}`,a=100,r=101,n=t.groups.map((k,b)=>({yoklamaId:k.yoklamaId||`yoklama_${b+1}_${Date.now()}`,sheetId:200+b,name:k.name.trim(),students:k.students.map(g=>({studentNo:g.studentNo.trim(),fullName:g.fullName.trim(),status:g.status||"aktif"})),sessionHeaders:[],totalColumns:se})),o={notebookName:s,version:t.meta.version??4,sortMode:t.meta.sortMode,courseTags:t.meta.courseTags||[],sourceMapping:t.meta.sourceMapping,createdAt:t.meta.createdAt||new Date().toISOString()},i=n.reduce((k,b)=>k+b.students.length,0),l=await fetch(M,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({properties:{title:s,locale:"tr_TR"},sheets:[{properties:{sheetId:a,title:le,gridProperties:{rowCount:Math.max(i+20,100),columnCount:6,frozenRowCount:1}}},...n.map(k=>({properties:{sheetId:k.sheetId,title:k.name,gridProperties:{rowCount:Math.max(k.students.length+50,200),columnCount:se,frozenRowCount:1,frozenColumnCount:2}}})),{properties:{sheetId:r,title:ae,hidden:!0,gridProperties:{rowCount:20,columnCount:2}}}]})});if(!l.ok)throw new Error("Yeni eYoklama Google E-Tablosu oluşturulamadı.");const c=(await l.json()).spreadsheetId;if(!c)throw new Error("Oluşturulan eYoklama dosyasının kimliği alınamadı.");const u=[{addProtectedRange:{protectedRange:{range:{sheetId:a},description:"Öğrenci Özeti (Otomatik Formüllü Salt-Okunur Sekme)",warningOnly:!1}}},{addProtectedRange:{protectedRange:{range:{sheetId:r},description:"eYoklama Sistem Konfigürasyonu",warningOnly:!1}}}];for(const k of n)u.push(...qt(k.sheetId,k.yoklamaId,k.students.length));if(!(await fetch(`${M}/${encodeURIComponent(c)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:u})})).ok)throw new Error("eYoklama sekme korumaları ve doğrulama kuralları uygulanamadı.");const m=[{range:`'${z(le)}'!A1`,values:Wt(n)},{range:`'${ae}'!A1`,values:[["key","value"],["meta_json",JSON.stringify(o)]]}];for(const k of n)m.push({range:`'${z(k.name)}'!A1`,values:[["ÖğrenciNo","İsimler","Durum"],...k.students.map(b=>[b.studentNo,b.fullName,b.status])]});if(!(await fetch(`${M}/${encodeURIComponent(c)}/values:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({valueInputOption:"USER_ENTERED",data:m})})).ok)throw new Error("eYoklama başlangıç öğrenci verileri ve özet formülleri yazılamadı.");return await zt(e,c),{notebook:{fileId:c,name:s,ownedByMe:!0,canEdit:!0,meta:o},groups:n,meta:o}}class et extends Error{status=401;constructor(t="Google oturumunuzun süresi doldu (401)."){super(t),this.name="UnauthorizedSheetError"}}function as(e){return e instanceof et||typeof e=="object"&&e!==null&&e.status===401}const Fe=50;async function ss(e,t,s,a,r,n=1e3){if(r<a)return 0;const o=a+Fe,i=[{appendDimension:{sheetId:s,dimension:"COLUMNS",length:Fe}},...Vt(s,a,o,n)],l=await fetch(`${M}/${encodeURIComponent(t)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:i})});if(l.status===401)throw new et;if(!l.ok)throw new Error("Yoklama sekmesi için yeni sütunlar (+50) genişletilemedi.");return Fe}async function tt(e,t){const{spreadsheetId:s,group:a,headerTitle:r,teacherNote:n,marksByStudentNo:o}=t,i=3+(a.sessionHeaders?.length??0),l=a.totalColumns??26,d=await ss(e,s,a.sheetId,l,i,Math.max(a.students.length+200,1e3)),c=H(i),u=[[r.trim()],...a.students.map(k=>[k.status==="pasif"?"":o[k.studentNo]??t.missingMark??"-"])],p=`'${z(a.name)}'!${c}1:${c}${u.length}`,m=new URL(`${M}/${encodeURIComponent(s)}/values/${encodeURIComponent(p)}`);m.searchParams.set("valueInputOption","USER_ENTERED");const y=await fetch(m.toString(),{method:"PUT",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({range:p,majorDimension:"ROWS",values:u})});if(y.status===401)throw new et;if(!y.ok)throw new Error("Yoklama kaydı Google Sheets sütununa yazılamadı.");return n?.trim()&&await fetch(`${M}/${encodeURIComponent(s)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:[{updateCells:{range:{sheetId:a.sheetId,startRowIndex:0,endRowIndex:1,startColumnIndex:i,endColumnIndex:i+1},rows:[{values:[{note:`Yoklamayı Alan: ${n.trim()}`}]}],fields:"note"}}]})}),{columnIndex:i,columnLetter:c,expandedColumnsBy:d}}async function Pe(e,t){const s=new URL(`${M}/${encodeURIComponent(t)}`);s.searchParams.set("fields","sheets(properties(sheetId,title,hidden,gridProperties))");const a=await fetch(s.toString(),{headers:{Authorization:`Bearer ${e}`}});if(!a.ok)throw new Error("Kaynak Google E-Tablosunun sekmeleri okunamadı.");return((await a.json()).sheets||[]).filter(n=>!n.properties?.hidden&&!!n.properties?.title).map(n=>({sheetId:n.properties?.sheetId??0,title:n.properties?.title||"Sekme",rowCount:n.properties?.gridProperties?.rowCount??1e3,columnCount:n.properties?.gridProperties?.columnCount??26}))}async function Le(e,t,s,a="A1:Z30"){const r=`'${z(s)}'!${a}`,n=`${M}/${encodeURIComponent(t)}/values/${encodeURIComponent(r)}`,o=await fetch(n,{headers:{Authorization:`Bearer ${e}`}});if(!o.ok)throw new Error(`"${s}" sekmesindeki hücre aralığı (${a}) okunamadı.`);return((await o.json()).values||[]).map(l=>l.map(d=>String(d??"")))}async function ns(e,t){const s=new URL(`${M}/${encodeURIComponent(t)}`);s.searchParams.set("fields","spreadsheetId,properties(title),sheets(properties(sheetId,title,hidden,gridProperties),developerMetadata)");const a=await fetch(s.toString(),{headers:{Authorization:`Bearer ${e}`}});if(!a.ok)throw new Error("eYoklama defteri Google Sheets üzerinden yüklenemedi.");const r=await a.json(),n=r.sheets||[],o=n.filter(m=>{const y=m.properties?.title;return y&&y!==le&&y!==ae&&!m.properties?.hidden}),i=n.some(m=>m.properties?.title===ae),l=new URL(`${M}/${encodeURIComponent(t)}/values:batchGet`);i&&l.searchParams.append("ranges",`'${ae}'!A1:B10`);for(const m of o)l.searchParams.append("ranges",`'${z(m.properties?.title||"")}'!A1:ZZ1000`);let d=[];if(i||o.length>0){const m=await fetch(l.toString(),{headers:{Authorization:`Bearer ${e}`}});if(!m.ok)throw new Error("eYoklama sekme verileri okunamadı.");d=(await m.json()).valueRanges||[]}let c=null,u=0;if(i){const y=(d[u++]?.values||[]).find(k=>k[0]==="meta_json");if(y?.[1])try{c=JSON.parse(y[1])}catch{c=null}}const p=o.map((m,y)=>{const k=d[u++]?.values||[],b=(k[0]||[]).slice(3).map(I=>String(I??"").trim()),g=b.map(()=>({})),$=[];for(let I=1;I<k.length;I++){const E=k[I]||[],A=String(E[0]??"").trim(),Y=String(E[1]??"").trim();if(!A&&!Y)continue;const Oe=String(E[2]??"aktif").trim().toLowerCase()==="pasif"?"pasif":"aktif";$.push({studentNo:A,fullName:Y,status:Oe});for(let ne=0;ne<b.length;ne++){const W=String(E[3+ne]??"").trim().toLowerCase();(W==="+"||W==="-"||W==="i")&&(g[ne][A]=W)}}const S=(m.developerMetadata||[]).find(I=>I.metadataKey===jt),v=m.properties?.sheetId??y+200;return{yoklamaId:S?.metadataValue||`yoklama_${v}`,sheetId:v,name:m.properties?.title||`Grup ${y+1}`,students:$,sessionHeaders:b,sessionColumns:g,totalColumns:m.properties?.gridProperties?.columnCount??26}});return{spreadsheetId:t,title:r.properties?.title||"eYoklama Defteri",meta:c,groups:p}}const rs=.4,os=5;function is(e,t,s=!1){if(!t.length)return{isSafe:!1,safetyError:"Kaynak listede hiçbir öğrenci satırı bulunamadı. Aralık veya sütun eşleştirmesini kontrol edin.",items:[]};const a=new Set,r=new Set;for(const d of t){const c=d.studentNo.trim();if(!c)return{isSafe:!1,safetyError:"Kaynak listede Öğrenci No alanı boş olan satırlar var. Güncelleme durduruldu.",items:[]};a.has(c)&&r.add(c),a.add(c)}if(r.size>0)return{isSafe:!1,safetyError:`Kaynak listede tekrarlanan Öğrenci No tespit edildi (${Array.from(r).slice(0,5).join(", ")}). Güncelleme durduruldu.`,items:[]};const n=new Map,o=new Map;for(const d of e)for(const c of d.students)c.status==="aktif"?n.set(c.studentNo,{groupName:d.name,student:c}):o.set(`${d.name}::${c.studentNo}`,c);const i=[];for(const d of t){const c=d.studentNo.trim(),u=d.fullName.trim()||`Öğrenci ${c}`,p=d.groupName.trim()||"Genel Grup",m=n.get(c);if(m){m.groupName!==p?i.push({id:`diff_transfer_${c}`,type:"transferred",studentNo:c,fullName:u,oldFullName:m.student.fullName,groupName:p,oldGroupName:m.groupName,selectedByDefault:!0}):m.student.fullName!==u&&i.push({id:`diff_rename_${c}`,type:"renamed",studentNo:c,fullName:u,oldFullName:m.student.fullName,groupName:p,selectedByDefault:!0});continue}const y=o.get(`${p}::${c}`);i.push({id:y?`diff_reactivate_${c}`:`diff_add_${c}`,type:y?"reactivated":"added",studentNo:c,fullName:u,oldFullName:y?.fullName,groupName:p,selectedByDefault:!0})}let l=0;for(const[d,c]of n.entries())a.has(d)||(l++,i.push({id:`diff_missing_${d}`,type:"missing_in_source",studentNo:d,fullName:c.student.fullName,groupName:c.groupName,selectedByDefault:!1}));return!s&&n.size>=os&&l/n.size>=rs?{isSafe:!1,safetyError:`Beklenmedik toplu öğrenci kaybı tespit edildi (${n.size} aktif öğrenciden ${l} tanesi kaynakta bulunamadı). Yanlış sekme veya aralık seçilmiş olabilir.`,items:i}:{isSafe:!0,items:i}}function Jt(e,t){const s=e.map(n=>({...n,students:n.students.map(o=>({...o})),sessionHeaders:[...n.sessionHeaders||[]],sessionColumns:(n.sessionColumns||[]).map(o=>({...o}))})),a=n=>{let o=s.find(i=>i.name===n);if(!o){const i=Math.max(200,...s.map(l=>l.sheetId))+1;o={yoklamaId:`yoklama_${i}_${Date.now()}`,sheetId:i,name:n,students:[],sessionHeaders:[],sessionColumns:[],totalColumns:se},s.push(o)}return o},r=(n,o,i)=>{const l=a(n),d=l.students.find(c=>c.studentNo===o);d?(d.status="aktif",d.fullName=i):l.students.push({studentNo:o,fullName:i,status:"aktif"})};for(const n of t)if(n.type==="added"||n.type==="reactivated")r(n.groupName,n.studentNo,n.fullName);else if(n.type==="renamed"){const o=s.find(i=>i.name===n.groupName)?.students.find(i=>i.studentNo===n.studentNo);o&&(o.fullName=n.fullName)}else if(n.type==="transferred"){if(n.oldGroupName){const o=s.find(i=>i.name===n.oldGroupName)?.students.find(i=>i.studentNo===n.studentNo);o&&(o.status="pasif")}r(n.groupName,n.studentNo,n.fullName)}else if(n.type==="missing_in_source"){const o=s.find(i=>i.name===n.groupName)?.students.find(i=>i.studentNo===n.studentNo);o&&(o.status="pasif")}return s}async function ls(e,t,s){const a=new URL(`${M}/${encodeURIComponent(t)}`);a.searchParams.set("fields","sheets(properties(sheetId,title,gridProperties(rowCount)))");const r=await fetch(a.toString(),{headers:{Authorization:`Bearer ${e}`}});if(r.ok){const i=((await r.json()).sheets||[]).find(c=>c.properties?.title===le),l=i?.properties?.gridProperties?.rowCount??100,d=i?.properties?.sheetId;d!==void 0&&s>l&&await fetch(`${M}/${encodeURIComponent(t)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:[{appendDimension:{sheetId:d,dimension:"ROWS",length:s-l+50}}]})})}const n=`'${z(le)}'!A1:F`;await fetch(`${M}/${encodeURIComponent(t)}/values/${encodeURIComponent(n)}:clear`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({})})}async function _e(e,t,s,a,r){const n=a.filter(d=>!s.has(d.sheetId));if(n.length>0){const d=[];for(const u of n)d.push({addSheet:{properties:{sheetId:u.sheetId,title:u.name,gridProperties:{rowCount:Math.max(u.students.length+50,200),columnCount:se,frozenRowCount:1,frozenColumnCount:2}}}}),d.push(...qt(u.sheetId,u.yoklamaId,u.students.length));if(!(await fetch(`${M}/${encodeURIComponent(t)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:d})})).ok)throw new Error("Yeni yoklama grubu sekmesi Google Sheets üzerinde oluşturulamadı.")}const o=Wt(a);await ls(e,t,o.length);const i=[{range:`'${z(le)}'!A1:F${o.length}`,values:o},...a.map(d=>({range:`'${z(d.name)}'!A1:C${d.students.length+1}`,values:[["ÖğrenciNo","İsimler","Durum"],...d.students.map(c=>[c.studentNo,c.fullName,c.status])]}))];if(r&&i.push({range:`'${ae}'!A1:B2`,values:[["key","value"],["meta_json",JSON.stringify(r)]]}),!(await fetch(`${M}/${encodeURIComponent(t)}/values:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({valueInputOption:"USER_ENTERED",data:i})})).ok)throw new Error("Güncellenen öğrenci listesi ve Öğrenci Özeti Google Sheets’e yazılamadı.")}const be={presentTokens:["+","var","v","p","1","evet","✓","x"],absentTokens:["-","yok","y","a","0","hayır","hayir"],excusedTokens:["i","izinli","izin","r","raporlu","m","mazeretli"],emptyDefault:"skip"};function ds(e,t,s,a="skip"){const r=(n,o)=>{const i=n.split(",").map(l=>l.trim().toLocaleLowerCase("tr-TR")).filter(Boolean);return i.length?i:o};return{presentTokens:r(e,be.presentTokens),absentTokens:r(t,be.absentTokens),excusedTokens:r(s,be.excusedTokens),emptyDefault:a}}function cs(e,t=be){const s=e.trim().toLocaleLowerCase("tr-TR");return s?t.presentTokens.map(a=>a.toLocaleLowerCase("tr-TR")).includes(s)?"+":t.excusedTokens.map(a=>a.toLocaleLowerCase("tr-TR")).includes(s)?"i":t.absentTokens.map(a=>a.toLocaleLowerCase("tr-TR")).includes(s)?"-":null:t.emptyDefault&&t.emptyDefault!=="skip"?t.emptyDefault:null}function us(e,t=1){const s=e.trim();if(!s){const o=new Date,i=String(o.getDate()).padStart(2,"0"),l=String(o.getMonth()+1).padStart(2,"0");return`${i}.${l}.${o.getFullYear()} · 09:00 · Eski Ders ${t}`}if(/^\d{1,2}\.\d{1,2}\.\d{4}\s*·/.test(s))return s;const a=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s+(.+))?$/.exec(s);if(a){const o=String(a[1]).padStart(2,"0"),i=String(a[2]).padStart(2,"0"),l=a[3],d=(a[4]||"").trim();return d?`${o}.${i}.${l} · 09:00 · ${d}`:`${o}.${i}.${l} · 09:00`}const r=/^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(.+))?$/.exec(s);if(r){const o=r[1],i=String(r[2]).padStart(2,"0"),l=String(r[3]).padStart(2,"0"),d=(r[4]||"").trim();return d?`${l}.${i}.${o} · 09:00 · ${d}`:`${l}.${i}.${o} · 09:00`}return`01.09.${new Date().getFullYear()} · 09:00 · ${s}`}function ps(e){const{grid:t,headerRowIndex:s,dataStartRowIndex:a,dataEndRowIndex:r,studentNoCol:n,groupCol:o,fixedGroupName:i,historyColIndices:l,symbolMap:d=be,excludedRowKeys:c=new Set}=e,u=t[s]||[],p=new Map,m=(i||"").trim()||"Genel Grup";for(let y=a;y<=Math.min(r,t.length-1);y++){const k=`row_${y+1}`;if(c.has(k)||e.selectedRows?.size&&y<=(e.selectionEndRowIndex??r)&&!e.selectedRows.has(y))continue;const b=t[y]||[],g=String(b[n]??"").trim();if(!g)continue;const $=(o!==void 0&&o>=0?String(b[o]??"").trim():"")||m;let S=p.get($);S||(S=l.map((v,I)=>{const E=String(u[v]??"").trim();return{colIndex:v,columnLetter:H(v),rawHeader:E,normalizedHeader:us(E,I+1),marksByStudentNo:{}}}),p.set($,S)),l.forEach((v,I)=>{const E=String(b[v]??""),A=cs(E,d);A&&(S[I].marksByStudentNo[g]=A)})}for(const[y,k]of p.entries())p.set(y,k.filter(b=>Object.keys(b.marksByStudentNo).length>0));return p}async function ms(e,t,s,a){let r=0,n=0;for(const o of s){const i=a.get(o.name)||[];let l=[...o.sessionHeaders||[]],d=[...o.sessionColumns||[]],c=o.totalColumns??26;for(const u of i){const p=await tt(e,{spreadsheetId:t,group:{...o,sessionHeaders:l,sessionColumns:d,totalColumns:c},headerTitle:u.normalizedHeader,teacherNote:"Eski Yoklama Aktarımı",marksByStudentNo:u.marksByStudentNo,missingMark:""});l=[...l,u.normalizedHeader],d=[...d,{...u.marksByStudentNo}],c+=p.expandedColumnsBy,n+=p.expandedColumnsBy,r++}o.sessionHeaders=l,o.sessionColumns=d,o.totalColumns=c}return{sessionsImported:r,totalExpandedColumns:n}}async function fs(e,t,s){const a=`'${ae}'!A1:B2`,r=new URL(`${M}/${encodeURIComponent(t)}/values/${encodeURIComponent(a)}`);if(r.searchParams.set("valueInputOption","RAW"),!(await fetch(r.toString(),{method:"PUT",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({range:a,majorDimension:"ROWS",values:[["key","value"],["meta_json",JSON.stringify(s)]]})})).ok)throw new Error("Kaynak eşleştirmesi kaydedilemedi. Lütfen tekrar deneyin.")}function ys(e){const t=e.split("·").map(i=>i.trim()).filter(Boolean),s=t[0]||"",a=t[1]||"09:00",r=t.slice(2).join(" · ")||void 0,n=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s),o=/^(\d{1,2}):(\d{2})$/.exec(a);if(n){const i=Number.parseInt(n[1]||"1",10),l=Number.parseInt(n[2]||"1",10)-1,d=Number.parseInt(n[3]||"2026",10),c=o?Number.parseInt(o[1]||"9",10):9,u=o?Number.parseInt(o[2]||"0",10):0,p=new Date(d,l,i,c,u,0,0);if(!Number.isNaN(p.getTime()))return{takenAtIso:p.toISOString(),courseName:r}}return{takenAtIso:new Date().toISOString(),courseName:e.trim()||void 0}}function Zt(e,t){const s=typeof e=="string"?new Date(e):e,a=Number.isNaN(s.getTime())?new Date:s,r=String(a.getDate()).padStart(2,"0"),n=String(a.getMonth()+1).padStart(2,"0"),o=a.getFullYear(),i=String(a.getHours()).padStart(2,"0"),l=String(a.getMinutes()).padStart(2,"0"),d=`${r}.${n}.${o} · ${i}:${l}`,c=(t||"").trim();return c?`${d} · ${c}`:d}function hs(e){return e==="+"?"present":e==="i"?"excused":"absent"}function gs(e,t="Öğretmen"){const s=e.map(n=>({id:n.yoklamaId,name:n.name,students:n.students.filter(o=>o.status==="aktif").map(o=>({id:o.studentNo,firstName:o.fullName,lastName:"",listId:n.yoklamaId,listName:n.name}))})),a=[],r={};for(const n of e){const o=n.sessionHeaders||[],i=n.sessionColumns||[];o.forEach((l,d)=>{if(!l)return;const c=i[d]||{},u=ys(l),p=`${n.yoklamaId}_col_${d}`,m=[];for(const b of n.students){const g=c[b.studentNo];g&&m.push({studentId:b.studentNo,firstName:`${b.studentNo} · ${b.fullName}`,lastName:"",status:hs(g)})}const y=u.courseName?`${n.name} · ${u.courseName}`:n.name,k={id:p,listId:n.yoklamaId,listName:y,courseName:u.courseName,takenAt:u.takenAtIso,takenByName:t,entries:m};a.push(k),r[p]={attendance:k,entries:m}})}return a.sort((n,o)=>new Date(o.takenAt).getTime()-new Date(n.takenAt).getTime()),{lists:s,records:a,sessionDetailsCache:r}}function de(e,t,s){const a=t.getState().session.displayName||"Öğretmen",{lists:r,records:n,sessionDetailsCache:o}=gs(e,a);t.setState({classes:{groups:e,lists:r,...s},history:{records:n,sessionDetailsCache:o,groupIndex:{}}})}async function at(e,t){const s=t.getState().session.accessToken;if(!(!s||!e)){t.setState({classes:{activeNotebookId:e,isLoading:!0,loadError:void 0}}),Ze(e),await t.refresh();try{const a=await ns(s,e),n=(t.getState().classes.notebooks||[]).map(o=>o.fileId===e?{...o,name:a.title,meta:a.meta||o.meta}:o);q(n),de(a.groups,t,{notebooks:n,activeNotebookId:e,isLoading:!1})}catch(a){t.setState({classes:{isLoading:!1,loadError:a instanceof Error?a.message:"Yoklama defteri yüklenemedi."}})}await t.refresh()}}async function bs(e){const t=e.getState().session.accessToken;if(t){e.setState({classes:{isLoading:!0,loadError:void 0}}),await e.refresh();try{const s=await Ja(t),a=e.getState().classes.notebooks||[],r=new Map;for(const l of[...s,...a])r.has(l.fileId)||r.set(l.fileId,l);const n=Array.from(r.values());q(n);const o=e.getState().classes.activeNotebookId,i=n.find(l=>l.fileId===o)?.fileId||n[0]?.fileId||"";if(e.setState({classes:{notebooks:n,activeNotebookId:i,isLoading:!1}}),i){await at(i,e);return}}catch{e.setState({classes:{isLoading:!1}})}await e.refresh()}}async function ks(e){const t=e.getState().session.accessToken;if(t)try{const s=await Qe(t,"connect-notebook");if(!s)return;const a=await Za(t,s.id);await zt(t,s.id).catch(()=>{});const r=e.getState().classes.notebooks||[],n=[a,...r.filter(o=>o.fileId!==a.fileId)];q(n),e.setState({classes:{notebooks:n,activeNotebookId:a.fileId}}),w(`"${a.name}" bağlandı.`),await at(a.fileId,e)}catch(s){w(s instanceof Error?s.message:"Yoklama defteri bağlanamadı.")}}function f(e){return String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function ht(e){return`${H(e.col)}${e.row+1}`}function gt(e){const t=/^([A-Z]+)(\d+)$/i.exec(e.trim());if(!t)return null;const s=(t[1]||"").toUpperCase(),a=Number.parseInt(t[2]||"0",10);if(a<1)return null;let r=0;for(let n=0;n<s.length;n++)r=r*26+(s.charCodeAt(n)-64);return{row:a-1,col:r-1}}function F(e,t){const s=Math.min(e.row,t.row),a=Math.max(e.row,t.row),r=Math.min(e.col,t.col),n=Math.max(e.col,t.col);return{startRow:s,endRow:a,startCol:r,endCol:n,startA1:ht({row:s,col:r}),endA1:ht({row:a,col:n})}}function Re(e,t=500){const s=Math.min(e.length,t);let a=0,r=2;for(let n=0;n<s;n++){const o=e[n]||[];for(let i=0;i<Math.min(o.length,26);i++)String(o[i]??"").trim()!==""&&(a=Math.max(a,n),r=Math.max(r,i))}return{lastRow:a,lastCol:r}}function Qt(e,t,s,a){const r=e[t.startRow]||[],n=s?t.startRow+1:t.startRow,o=Math.min(t.endRow,e.length-1),i=!!(a&&a.size>0),l=[];for(let d=t.startCol;d<=t.endCol;d++){const c=H(d),u=String(r[d]??"").trim(),p=s&&u?`${c} — ${u}`:`Sütun ${c}`,m=[];for(let g=n;g<=o&&m.length<3;g++){if(i&&!a.has(g))continue;const $=String((e[g]||[])[d]??"").trim();$&&!m.includes($)&&m.push($)}const y=m.length?` (${m.join(", ")}...)`:"",k=`Sütun ${c}${y}`,b=m.length?`${m.join(", ")}…`:"";l.push({colIndex:d,letter:c,headerLabel:p,sampleLabel:k,sampleText:b,samples:m})}return l}function Xt(e,t,s,a,r){const n=s?t.startRow+1:t.startRow,o=Math.min(t.endRow,e.length-1),i=a?e.length-1:o,l=!!(r&&r.size>0),d=[];for(let c=n;c<=i;c++){if(l&&c<=o&&!r.has(c))continue;const u=e[c]||[],p={};let m=!1;for(let y=t.startCol;y<=t.endCol;y++){const k=String(u[y]??"").trim();p[y]=k,k&&(m=!0)}m&&d.push({sheetRowNumber:c+1,cells:p})}return d}function vs(e,t,s,a,r,n){const{lastRow:o}=Re(e,500),i=Math.min(Math.max(o+1,1),500),l=Math.max(4,...e.slice(0,i).map(S=>Math.min(S.length,20))),d=n?.rowPickMode||"range",c=n?.rangeAnchorRow??null,u=t&&s?F(t,s):t?F(t,t):null,p=new Set;if(n?.selectedRows&&n.selectedRows.size>0)for(const S of n.selectedRows)p.add(S);else if(t&&s&&u)for(let S=u.startRow;S<=u.endRow;S++)p.add(S);else t&&p.add(t.row);const m=!!(n?.selectedRows&&n.selectedRows.size>0),y=p.size>0,k=Array.from({length:l},(S,v)=>`<th scope="col" class="col-header-btn ${!!(u&&v>=u.startCol&&v<=u.endCol)?"col-in-range":""}" data-action="wizard-pick-col-header" data-col="${v}" title="Sütun ${H(v)} seç">${H(v)}</th>`).join(""),b=Array.from({length:i},(S,v)=>{const I=e[v]||[],E=p.has(v),A=c!==null?c===v:!!(u&&y&&!m&&v===u.startRow),Y=!!(!m&&u&&t&&s&&v===u.endRow),Oe=!!(p.has(0)&&a&&v===0),ne=["range-row",E?"in-range":"",A?"range-row-start":"",Y?"range-row-end":"",Oe?"range-row-header":""].filter(Boolean).join(" "),W=A&&Y?'<span class="cell-anchor-tag">İlk</span><span class="cell-anchor-tag end">Son</span>':A?'<span class="cell-anchor-tag">İlk</span>':Y?'<span class="cell-anchor-tag end">Son</span>':"",Ta=Array.from({length:l},(kr,Ie)=>{const Ea=String(I[Ie]??"").trim();return`<td class="range-cell ${E&&!!(u&&Ie>=u.startCol&&Ie<=u.endCol)?"in-range":""}" data-action="wizard-pick-cell" data-row="${v}" data-col="${Ie}" title="Satır ${v+1}"><div class="range-cell-inner"><span>${f(Ea||"·")}</span></div></td>`}).join("");return`<tr class="${ne}"><th scope="row" class="row-num-col" data-action="wizard-pick-row-header" data-row="${v}" title="Satır ${v+1} seç">${v+1}${W?` ${W}`:""}</th>${Ta}</tr>`}).join("");let g="range-guide-bar",$=d==="single"?"👆 Satırlara tek tek dokunarak ekle veya çıkar":"👇 1. Adım: İlk öğrencinin satırına tıkla";if(c!==null&&d==="range")g="range-guide-bar step-2 tabular-nums",$=`👇 2. Adım: Şimdi son öğrencinin satırına tıkla (Başlangıç: Satır ${c+1})`;else if(y&&(m||t&&s)){const S=!!(u&&p.size===u.endRow-u.startRow+1);g="range-guide-bar done tabular-nums",$=`✓ ${p.size} satır seçildi${S&&u?` (Satır ${u.startRow+1} → ${u.endRow+1})`:""}${r?" +":""}`}else t&&!m&&(g="range-guide-bar step-2 tabular-nums",$=`👇 2. Adım: Şimdi son öğrencinin satırına tıkla (Başlangıç: Satır ${t.row+1})`);return`
    <div class="stack" style="gap:10px">
      <div class="ios-segmented" role="group" aria-label="Satır seçme modu">
        <button type="button" class="ios-segmented-btn ${d==="range"?"active":""}" data-action="wizard-set-row-mode" data-mode="range" aria-pressed="${d==="range"}">Aralık Seç</button>
        <button type="button" class="ios-segmented-btn ${d==="single"?"active":""}" data-action="wizard-set-row-mode" data-mode="single" aria-pressed="${d==="single"}">Tek Tek Seç</button>
        <button type="button" class="ios-segmented-btn" data-action="wizard-select-all-range">Tümünü Seç</button>
      </div>
      <div class="${g} row between" id="rangePickerCaption" aria-live="polite" style="gap:10px">
        <span>${$}</span>
        ${y||c!==null?'<button type="button" class="btn secondary small" data-action="wizard-reset-range">Temizle</button>':""}
      </div>
      <div tabindex="0" role="region" aria-labelledby="rangePickerCaption" class="table-wrapper range-grid-wrapper">
        <table class="range-grid-table">
          <thead><tr><th scope="col" class="row-num-col">#</th>${k}</tr></thead>
          <tbody>${b}</tbody>
        </table>
      </div>
      ${p.has(0)?`<div class="ios-settings-group"><div class="ios-settings-row"><div class="checkbox-row"><input type="checkbox" id="wizHasHeaderRow" name="wizHasHeaderRow" data-action="wizard-toggle-header-row" ${a?"checked":""} /><label for="wizHasHeaderRow">İlk satır başlık satırıdır (hariç tut)</label></div></div></div>`:""}
    </div>
  `}const ws=["studentNoCol","firstNameCol","lastNameCol","labelCol","groupCol"];function ea(e,t,s){return e.hasHeaderRow?ws.flatMap(a=>{const r=e[a];return r===void 0||r<0||r>=52?[]:[{field:a,column:r,header:String(t[s]?.[r]??"").trim()}]}):[]}function $s(e,t,s){for(const a of e.primaryHeaders||[])if(e[a.field]===a.column&&String(t[s]?.[a.column]??"").trim()!==a.header)return"İlk tabloda seçilen bir sütunun başlığı değişmiş. Sütunu yeniden seçin veya kaynak tabloyu düzeltin.";return null}function Ss(e,t){const s=[],a=(o,i)=>{const l=new Map;o.length||s.push({source:i,kind:"empty-source",key:"",rows:[]});for(const d of o){const c=d.key.trim();if(!c){s.push({source:i,kind:"empty",key:"",rows:[d.rowNumber]});continue}const u=l.get(c)||[];u.push(d),l.set(c,u)}for(const[d,c]of l)c.length>1&&s.push({source:i,kind:"duplicate",key:d,rows:c.map(u=>u.rowNumber)});return l},r=a(e,"primary"),n=a(t,"additional");for(const[o,i]of r)n.has(o)||s.push({source:"primary",kind:"unmatched",key:o,rows:i.map(l=>l.rowNumber)});for(const[o,i]of n)r.has(o)||s.push({source:"additional",kind:"unmatched",key:o,rows:i.map(l=>l.rowNumber)});return s.length?{ok:!1,problems:s}:{ok:!0,pairs:e.map(o=>({primary:o,additional:n.get(o.key.trim())[0]}))}}const x=52;function ta(e,t,s,a,r){const n=u=>!!u?.some(p=>String(p??"").trim()),o=t.filter(u=>n(e[u])).map(u=>({rowNumber:u+1,key:String(e[u]?.[a.primaryKeyCol]??""),index:u})),i=a.startRow+(a.hasHeaderRow?1:0),l=Array.from({length:Math.max(0,a.endRow-i+1)},(u,p)=>i+p).filter(u=>n(s[u])).map(u=>({rowNumber:u+1,key:String(s[u]?.[a.additionalKeyCol]??""),index:u})),d=Ss(o,l);if(!d.ok)return{problems:d.problems};const c=e.map(u=>[...u]);for(const u of d.pairs){const p=c[u.primary.index]||(c[u.primary.index]=[]);for(let m=0;m<x;m++)p[a.outputStartCol+m]=String(s[u.additional.index]?.[m]??"")}if(r!==void 0&&a.hasHeaderRow&&c[r])for(let u=0;u<x;u++)c[r][a.outputStartCol+u]=String(s[a.startRow]?.[u]??"");return{grid:c,problems:[]}}function aa(e){return e.map(t=>{const s=t.source==="primary"?"İlk tablo":"Ek tablo",a=t.rows.map(r=>`Satır ${r}`).join(", ");return t.kind==="empty-source"?`${s}: seçili öğrenci satırı yok.`:t.kind==="empty"?`${s}: ${a} için ortak bilgi boş.`:t.kind==="duplicate"?`${s}: ${a} aynı ortak bilgiyi taşıyor (${t.key}).`:`${s}: ${a} için diğer tabloda eşleşme yok (${t.key}).`}).join(" ")}async function Ns(e,t,s,a,r){let n=t;const o=Array.from({length:Math.max(0,r-a+1)},(i,l)=>a+l).filter(i=>!(s.hasHeaderRow&&i===a));for(const[i,l]of(s.additionalSources||[]).entries()){if(!l.sourceFileId||!l.tabName||!Number.isInteger(l.startRow)||!Number.isInteger(l.endRow)||l.startRow<0||l.endRow<l.startRow||l.endRow>=2e3||!Number.isInteger(l.primaryKeyCol)||l.primaryKeyCol<0||l.primaryKeyCol>=l.outputStartCol||!Number.isInteger(l.additionalKeyCol)||l.additionalKeyCol<0||l.additionalKeyCol>=x||l.outputStartCol!==x*(i+1))throw new Error("Ek tablo eşleştirmesi eksik veya geçersiz. Güncelleme durduruldu.");if(l.primaryKeyHeader&&String(n[a]?.[l.primaryKeyCol]??"").trim()!==l.primaryKeyHeader)throw new Error("İlk tablodaki ortak bilgi sütununun başlığı değişmiş. Güncelleme durduruldu.");const d=await Ee(e,l.sourceFileId,l.sourceMimeType,async m=>{if(!(await Pe(e,m)).some(k=>k.title===l.tabName))throw new Error(`Ek tabloda "${l.tabName}" sayfası bulunamadı.`);return Le(e,m,l.tabName,"A1:AZ2000")}),c=Math.max(0,...d.map(m=>m.length)),u=[s.studentNoCol,s.firstNameCol,s.lastNameCol,s.labelCol,s.groupCol].filter(m=>m!==void 0&&m>=l.outputStartCol&&m<l.outputStartCol+x).map(m=>m-l.outputStartCol);if([l.additionalKeyCol,...u].some(m=>m>=c))throw new Error(`Ek tablodaki gerekli bir sütun bulunamadı (${l.sourceFileName}). Güncelleme durduruldu.`);if(l.columnHeaders?.some((m,y)=>m&&String(d[l.startRow]?.[y]??"").trim()!==m))throw new Error(`Ek tablonun sütun başlıkları değişmiş (${l.sourceFileName}). Güncelleme durduruldu.`);const p=ta(n,o,d,l,s.hasHeaderRow?a:void 0);if(p.problems.length)throw new Error(aa(p.problems));if(!("grid"in p))throw new Error("Ek tablo eşleştirilemedi.");n=p.grid}return n}async function Cs(e,t){if(t.isBusy||t.errorMsg||!t.mappingValidated||!t.mappingDraft)return;const s=e.getState(),a=s.classes.notebooks||[],r=a.find(o=>o.fileId===s.classes.activeNotebookId);if(!r?.ownedByMe||!r.canEdit||!r.meta){t.errorMsg="Bu tablo için kaynak eşleştirmesi kaydedilemiyor.",await e.refresh();return}const n={...r.meta,sourceMapping:t.mappingDraft};t.isBusy=!0,await e.refresh();try{await fs(s.session.accessToken,r.fileId,n);const o=a.map(i=>i.fileId===r.fileId?{...i,meta:n}:i);q(o),e.setState({classes:{notebooks:o}}),w("Kaynak eşleştirmesi kaydedildi.")}catch(o){t.errorMsg=o instanceof Error?o.message:"Kaynak eşleştirmesi kaydedilemedi."}finally{t.isBusy=!1}await e.refresh()}function Is(e,t){const s=(e[t.studentNoCol]||"").trim(),a=(e[t.firstNameCol]||"").trim(),r=t.lastNameCol!==void 0&&t.lastNameCol>=0?(e[t.lastNameCol]||"").trim():"",n=(r?`${a} ${r}`.trim():a)||`Öğrenci ${s}`,o=t.labelCol!==void 0&&t.labelCol>=0?(e[t.labelCol]||"").trim():"",i=(t.groupCol!==void 0&&t.groupCol>=0?(e[t.groupCol]||"").trim():"")||t.fixedGroupName||"Genel Grup";return{studentNo:s,fullName:o?`${n} [${o}]`:n,groupName:i}}function Ts(e){switch(e.type){case"added":return`+ Yeni öğrenci: ${e.studentNo} · ${e.fullName} (${e.groupName})`;case"reactivated":return`♻️ Yeniden aktif: ${e.studentNo} · ${e.fullName} (${e.groupName} — pasif satır tekrar aktifleştirilir)`;case"renamed":return`✎ İsim değişti: ${e.studentNo} · ${e.oldFullName||""} → ${e.fullName} (${e.groupName})`;case"transferred":return`↪ Grup değişti: ${e.studentNo} · ${e.fullName} (${e.oldGroupName||"?"} [pasif] → ${e.groupName} [aktif])`;case"missing_in_source":return`? Kaynakta bulunamıyor: ${e.studentNo} · ${e.fullName} (${e.groupName}) — pasife al (eski yoklamalar silinmez)`}}function Es(e,t){const s=t.getState().classes.groups||[],a=e.mappingDraft,r=[...Array.from({length:52},(o,i)=>({index:i,label:`İlk tablo · Sütun ${H(i)}`})),...(a?.additionalSources||[]).flatMap(o=>Array.from({length:52},(i,l)=>({index:o.outputStartCol+l,label:`${o.sourceFileName} · Sütun ${H(l)}`})))];let n="";if(e.mode==="one-time-add")n=`
      <fieldset class="wizard-fieldset">
        <legend>Tek Seferlik Öğrenci Ekle (Kaynak Sheet’e Dokunmadan)</legend>
        <div class="row" style="gap:8px">
          <div class="field" style="width:140px">
            <label for="oneTimeStuNo">Öğrenci No <span aria-hidden="true">*</span></label>
            <input type="text" id="oneTimeStuNo" placeholder="Örn: 148" autocorrect="off" />
          </div>
          <div class="field" style="flex:1">
            <label for="oneTimeStuName">Ad Soyad <span aria-hidden="true">*</span></label>
            <input type="text" id="oneTimeStuName" placeholder="Örn: Zeynep Arslan" />
          </div>
          <div class="field" style="width:150px">
            <label for="oneTimeStuGroup">Yoklama Grubu <span aria-hidden="true">*</span></label>
            <input type="text" id="oneTimeStuGroup" list="oneTimeGroupList" value="${f(s[0]?.name||"9-A")}" />
            <datalist id="oneTimeGroupList">
              ${s.map(o=>`<option value="${f(o.name)}"></option>`).join("")}
            </datalist>
          </div>
        </div>
        <button type="button" class="btn small" data-action="roster-submit-one-time" style="align-self:flex-start">
          Deftere Öğrenciyi Ekle
        </button>
      </fieldset>
    `;else if(e.mode==="edit-columns"&&a){const o=(i,l=!1)=>(l?`<option value="-1" ${i===void 0||i<0?"selected":""}>— Seçilmedi —</option>`:"")+r.map(d=>`<option value="${d.index}" ${d.index===i?"selected":""}>${f(d.label)}</option>`).join("");n=`
      <fieldset class="wizard-fieldset">
        <legend>Sütun Değiştir / Sütun Ekle (${f(a.tabName)})</legend>
        <div class="row" style="gap:10px">
          <div class="field" style="flex:1">
            <label for="remapStuNoCol">Öğrenci No Sütunu</label>
            <select id="remapStuNoCol">${o(a.studentNoCol)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapFirstCol">Ad / Ad Soyad Sütunu</label>
            <select id="remapFirstCol">${o(a.firstNameCol)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapLastCol">Soyad Sütunu (Ek Sütun)</label>
            <select id="remapLastCol">${o(a.lastNameCol,!0)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapGroupCol">Sınıf / Grup Sütunu</label>
            <select id="remapGroupCol">${o(a.groupCol,!0)}</select>
          </div>
        </div>
        <button type="button" class="btn small" data-action="roster-save-column-remap" ${e.isBusy?"disabled":""} style="align-self:flex-start">
          Eşleştirmeyi Kaydet ve Farkları Yeniden Tara
        </button>
      </fieldset>
    `}else n=e.errorMsg?"":e.diffItems.length?`
        <div class="stack" style="gap:8px">
          <div class="row between">
            <strong>Tespit Edilen Değişiklikler (${e.diffItems.length})</strong>
            <div class="row" style="gap:6px">
              <button type="button" class="btn secondary small" data-action="roster-select-all-diffs">
                Tümünü Seç
              </button>
              <button
                type="button"
                class="btn small ${e.isBusy?"loading":""}"
                data-action="roster-apply-selected-diffs"
                ${e.isBusy?"disabled":""}
              >
                Seçilenleri Uygula (${e.selectedDiffIds.size})
              </button>
            </div>
          </div>
          <div class="stack" style="gap:6px;max-height:300px;overflow:auto">
            ${e.diffItems.map(o=>{const i=e.selectedDiffIds.has(o.id);return`
                  <div class="checkbox-row share-chip-row">
                    <input
                      type="checkbox"
                      id="diffChk-${f(o.id)}"
                      data-action="roster-toggle-diff-item"
                      data-diff-id="${f(o.id)}"
                      ${i?"checked":""}
                    />
                    <label for="diffChk-${f(o.id)}">${f(Ts(o))}</label>
                  </div>
                `}).join("")}
          </div>
        </div>
      `:'<div class="notice success" role="status">Kaynak liste ile eYoklama defteri birebir güncel (fark bulunamadı).</div>';return`
    <section class="card stack wizard-shell" aria-labelledby="rosterUpdateTitle">
      <div class="row between">
        <div>
          <h3 id="rosterUpdateTitle" style="margin:0">Kontrollü Öğrenci Listesi Güncelleme</h3>
          <p class="muted tiny" style="margin:2px 0 0">Otomatik sessiz değişiklik yapılmaz; yalnızca onayladığınız satırlar güncellenir.</p>
        </div>
        <button type="button" class="btn secondary small" data-action="roster-close-modal" ${e.isBusy?"disabled":""}>Kapat</button>
      </div>

      <div class="row" style="gap:6px">
        <button type="button" class="btn ${e.mode==="diff"?"":"secondary"} small" data-action="roster-switch-mode" ${e.isBusy?"disabled":""} data-mode="diff">
          Fark Önizlemesi
        </button>
        <button type="button" class="btn ${e.mode==="edit-columns"?"":"secondary"} small" data-action="roster-switch-mode" ${e.isBusy?"disabled":""} data-mode="edit-columns">
          Sütun Değiştir
        </button>
        <button type="button" class="btn ${e.mode==="edit-columns"?"":"secondary"} small" data-action="roster-switch-mode" ${e.isBusy?"disabled":""} data-mode="edit-columns">
          Sütun Ekle
        </button>
        <button type="button" class="btn ${e.mode==="one-time-add"?"":"secondary"} small" data-action="roster-switch-mode" ${e.isBusy?"disabled":""} data-mode="one-time-add">
          Tek Seferlik Öğrenci Ekle
        </button>
      </div>

      ${e.errorMsg?`<div class="notice error" role="alert">${f(e.errorMsg)}</div>`:""}
      ${e.isBusy?'<p class="muted tiny">Kaynak Google Sheet taranıyor...</p>':n}
    </section>
  `}function sa(){return{isOpen:!1,mode:"diff",isBusy:!1,errorMsg:"",diffItems:[],selectedDiffIds:new Set,allowBulkLossOverride:!1,mappingDraft:null}}let N=sa();function Q(){return N}function Ae(){N=sa()}function Rs(e){return Es(N,e)}async function Ue(e,t=!1){if(N.isBusy)return;N.diffItems=[],N.selectedDiffIds.clear(),N.mappingValidated=!1;const s=e.getState(),a=s.session.accessToken,r=s.classes.activeNotebookId,n=(s.classes.notebooks||[]).find(i=>i.fileId===r),o=N.mappingDraft||n?.meta?.sourceMapping;if(!o||!o.sourceFileId){N.errorMsg='Bu defter için kayıtlı bir Kaynak Google Sheet eşleştirmesi bulunmuyor. "Tek Seferlik Öğrenci Ekle" ile doğrudan öğrenci ekleyebilirsiniz.',N.diffItems=[];return}N.mappingDraft={...o},N.isBusy=!0,N.errorMsg="",await e.refresh();try{let i=await Ee(a,o.sourceFileId,o.sourceMimeType,async g=>{if(!(await Pe(a,g)).some(S=>S.title===o.tabName))throw new Error(`Kaynak dosyada "${o.tabName}" sekmesi bulunamadı veya silinmiş.`);return await Le(a,g,o.tabName,"A1:AZ2000")});const l=gt(o.startCell),d=gt(o.endCell);if(!l||!d||l.row>=2e3||d.row>=2e3)throw new Error("Kayıtlı satır aralığı geçersiz veya okunabilir sınırın dışında. Güncelleme durduruldu.");const c=F(l,d),u=$s(o,i,c.startRow);if(u)throw new Error(u);i=await Ns(a,i,o,c.startRow,c.endRow);const p=Math.max(...i.map(g=>g.length),0);if(o.studentNoCol<0)throw new Error("Kaynak listeyi güvenle güncellemek için öğrenci numarası sütunu seçin.");if([o.studentNoCol,o.firstNameCol,o.lastNameCol,o.labelCol,o.groupCol].some(g=>g!==void 0&&g>=p))throw new Error('Kaynak dosyada eşleştirilen Öğrenci No veya Ad Soyad sütunu kaybolmuş. "Sütun Değiştir" ile güncelleyin.');const m=Math.max(c.endCol,...[o.studentNoCol,o.firstNameCol,o.lastNameCol,o.labelCol,o.groupCol].filter(g=>g!==void 0&&g>=0)),k=Xt(i,{...c,endCol:m},o.hasHeaderRow,o.includeBottomRows).map(({cells:g})=>Is(g,o)),b=is(s.classes.groups||[],k,t);b.isSafe?(N.mappingValidated=!0,o.primaryHeaders&&(N.mappingDraft={...o,primaryHeaders:ea(o,i,c.startRow)}),N.diffItems=b.items,N.selectedDiffIds=new Set(b.items.filter(g=>g.selectedByDefault).map(g=>g.id))):N.errorMsg=b.safetyError||"Güvenlik denetimi başarısız oldu."}catch(i){N.errorMsg=i instanceof Error?i.message:"Kaynak dosya okunamadı."}finally{N.isBusy=!1}await e.refresh()}async function As(e){await Cs(e,N)}async function Ms(e){if(N.isBusy||N.errorMsg){w("Önce kaynak listesini hatasız kontrol edin.");return}const t=e.getState(),s=t.session.accessToken,a=t.classes.activeNotebookId||"",r=t.classes.groups||[],n=t.classes.notebooks||[],o=n.find(l=>l.fileId===a),i=N.diffItems.filter(l=>N.selectedDiffIds.has(l.id));if(!i.length){w("Uygulanacak en az 1 değişiklik seçin.");return}N.isBusy=!0,await e.refresh();try{const l=new Set(r.map(p=>p.sheetId)),d=Jt(r,i),c=o?.meta&&N.mappingDraft?{...o.meta,sourceMapping:N.mappingDraft}:o?.meta;await _e(s,a,l,d,c);const u=n.map(p=>p.fileId===a?{...p,meta:c}:p);q(u),de(d,e,{notebooks:u}),Ae(),w(`${i.length} öğrenci değişikliği onaylanarak uygulandı.`)}catch(l){N.isBusy=!1,N.errorMsg=l instanceof Error?l.message:"Değişiklikler uygulanamadı."}await e.refresh()}async function Bs(e,t,s,a){const r=e.trim(),n=t.trim(),o=s.trim();if(!r||!n||!o){w("Öğrenci No, Ad Soyad ve Grup alanları zorunludur.");return}const i=a.getState(),l=i.classes.groups||[];for(const p of l)if(p.students.find(y=>y.studentNo===r&&y.status==="aktif")){w(`Öğrenci No (${r}) zaten ${p.name} grubunda aktif kayıtlı.`);return}const c=l.find(p=>p.name===o)?.students.some(p=>p.studentNo===r&&p.status==="pasif"),u={id:`onetime_${r}`,type:c?"reactivated":"added",studentNo:r,fullName:n,groupName:o,selectedByDefault:!0};N.isBusy=!0,await a.refresh();try{const p=new Set(l.map(y=>y.sheetId)),m=Jt(l,[u]);await _e(i.session.accessToken,i.classes.activeNotebookId||"",p,m),de(m,a),Ae(),w(`${r} · ${n} (${o}) deftere eklendi.`)}catch(p){N.isBusy=!1,N.errorMsg=p instanceof Error?p.message:"Öğrenci eklenemedi."}await a.refresh()}const xs=180*1e3;function na(e=new Date){const t=e.getFullYear(),s=String(e.getMonth()+1).padStart(2,"0"),a=String(e.getDate()).padStart(2,"0"),r=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${t}-${s}-${a}T${r}:${n}`}function ra(){return{isOpen:!1,yoklamaId:"",marksByStudentNo:{},searchQuery:"",dateTimeLocal:na(),courseName:"",showDatePicker:!1,showCourseInput:!1,showSearchInput:!1,isSaving:!1,needsTokenRefresh:!1,lastSavedRecordId:"",lastSavedHeaderTitle:""}}let T=ra();function X(){return T}function Ds(){T=ra()}function Gs(e="-"){return e==="-"?"+":e==="+"?"i":"-"}function Ps(e,t=Date.now(),s=Pt()){const a=s[e];return a?t-a<xs:!1}function oa(e,t=new Date){const s={};for(const a of e.students)a.status==="aktif"&&(s[a.studentNo]="-");T={isOpen:!0,yoklamaId:e.yoklamaId,marksByStudentNo:s,searchQuery:"",dateTimeLocal:na(t),courseName:"",showDatePicker:!1,showCourseInput:!1,showSearchInput:!1,isSaving:!1,needsTokenRefresh:!1,lastSavedRecordId:"",lastSavedHeaderTitle:""}}function Ls(e){const t=T.marksByStudentNo[e]||"-",s=Gs(t);return T.marksByStudentNo[e]=s,s}function _s(e,t){for(const s of e.students)s.status==="aktif"&&(T.marksByStudentNo[s.studentNo]=t)}function ia(e,t,s,a,r){const o=r.getState().classes.groups||[];let i="";const l=o.map(d=>{if(d.yoklamaId!==e.yoklamaId)return d;const c=[...d.sessionHeaders||[],t],u=[...d.sessionColumns||[],{...s}];return i=`${d.yoklamaId}_col_${c.length-1}`,{...d,sessionHeaders:c,sessionColumns:u,totalColumns:(d.totalColumns??26)+a}});return de(l,r),i}async function la(e,t=!1){if(T.isSaving)return!1;const s=e.getState(),a=s.classes.activeNotebookId||"",r=(s.classes.groups||[]).find(l=>l.yoklamaId===T.yoklamaId);if(!a||!r)return w("Aktif yoklama grubu bulunamadı."),!1;const n=`${a}::${r.yoklamaId}`;if(!t&&Ps(n)&&!(typeof window<"u"?window.confirm("Az önce zaten kaydedildi, yeni ders olarak tekrar eklensin mi?"):!0))return!1;const o=Zt(T.dateTimeLocal||new Date,T.courseName),i=s.session.displayName||s.session.email||"Öğretmen";if(typeof navigator<"u"&&navigator.onLine===!1){const l={id:`pending_${Date.now()}`,spreadsheetId:a,yoklamaId:r.yoklamaId,sheetId:r.sheetId,groupName:r.name,headerTitle:o,takenAtIso:new Date(T.dateTimeLocal||Date.now()).toISOString(),teacherNote:i,marksByStudentNo:{...T.marksByStudentNo},createdAtMs:Date.now()};return ut(l),w("Çevrimdışısınız. Yoklama cihaz kuyruğuna kaydedildi; internet gelince gönderilecek."),!0}T.isSaving=!0,T.needsTokenRefresh=!1,await e.refresh();try{const l=await tt(s.session.accessToken,{spreadsheetId:a,group:r,headerTitle:o,teacherNote:i,marksByStudentNo:T.marksByStudentNo});xa(n);const d=ia(r,o,T.marksByStudentNo,l.expandedColumnsBy,e);return T.isSaving=!1,T.lastSavedRecordId=d,T.lastSavedHeaderTitle=o,w("Yoklama Google Sheets’e kaydedildi."),await e.refresh(),!0}catch(l){if(T.isSaving=!1,as(l))return T.needsTokenRefresh=!0,w('Oturum süresi doldu. "Oturumu Yenile ve Kaydet" düğmesine dokunun.'),await e.refresh(),!1;const d={id:`pending_${Date.now()}`,spreadsheetId:a,yoklamaId:r.yoklamaId,sheetId:r.sheetId,groupName:r.name,headerTitle:o,takenAtIso:new Date(T.dateTimeLocal||Date.now()).toISOString(),teacherNote:i,marksByStudentNo:{...T.marksByStudentNo},createdAtMs:Date.now()};return ut(d),w("Bağlantı hatası: Yoklama bekleyen kuyruğa alındı."),await e.refresh(),!1}}async function Hs(e){try{const t=await Ot();return e.setState({session:{accessToken:t,isAuthenticated:!0}}),T.needsTokenRefresh=!1,await la(e,!0)}catch(t){return w(t instanceof Error?t.message:"Oturum yenilenemedi."),!1}}async function da(e){const t=Ge();if(!t.length)return 0;const s=e.getState().session.accessToken;if(!s)return 0;let a=0;const r=e.getState().classes.groups||[];for(const n of t){const o=r.find(i=>i.yoklamaId===n.yoklamaId);if(o)try{const i=await tt(s,{spreadsheetId:n.spreadsheetId,group:o,headerTitle:n.headerTitle,teacherNote:n.teacherNote,marksByStudentNo:n.marksByStudentNo});Da(n.id),ia(o,n.headerTitle,n.marksByStudentNo,i.expandedColumnsBy,e),a++}catch{break}}return a>0&&(w(`Bekleyen ${a} çevrimdışı yoklama Google Sheets’e gönderildi.`),await e.refresh()),a}const _=e=>typeof document<"u"?document.getElementById(e):null;function Z(){if(typeof document>"u")return;const e=X(),t=_("takeDateTimeInput");t?.value&&(e.dateTimeLocal=t.value);const s=_("takeCourseInput");s&&(e.courseName=s.value);const a=_("takeStudentSearchInput");a&&(e.searchQuery=a.value)}async function Os(e,t,s,a){if(e==="open-take-attendance"&&t.yoklamaId){const r=(a.getState().classes.groups||[]).find(n=>n.yoklamaId===t.yoklamaId);return r&&(oa(r),a.navigate("classes"),await a.refresh()),!0}if(e==="close-take-attendance")return Ds(),await a.refresh(),!0;if(e==="take-toggle-date-pill"){Z();const r=X();return r.showDatePicker=!r.showDatePicker,await a.refresh(),!0}if(e==="take-toggle-course-pill"){Z();const r=X();return r.showCourseInput=!r.showCourseInput,await a.refresh(),!0}if(e==="take-toggle-search-box"){Z();const r=X();return r.showSearchInput=!r.showSearchInput,await a.refresh(),!0}if(e==="tap-student-mark"&&t.studentNo)return Z(),Ls(t.studentNo),await a.refresh(),!0;if(e==="take-mark-all"&&(t.symbol==="+"||t.symbol==="-")){Z();const r=X(),n=(a.getState().classes.groups||[]).find(o=>o.yoklamaId===r.yoklamaId);return n&&(_s(n,t.symbol),await a.refresh()),!0}if(e==="submit-take-attendance")return Z(),await la(a),!0;if(e==="refresh-token-and-save")return Z(),await Hs(a),!0;if(e==="flush-offline-queue")return await da(a),!0;if(e==="open-roster-update"){Ae();const r=Q();return r.isOpen=!0,r.mode=t.mode||"diff",a.navigate("classes"),r.mode==="diff"||r.mode==="edit-columns"?await Ue(a):await a.refresh(),!0}if(e.startsWith("roster-")&&Q().isBusy)return!0;if(e==="roster-close-modal")return Ae(),await a.refresh(),!0;if(e==="roster-switch-mode"&&t.mode){const r=Q();return r.mode=t.mode,r.errorMsg="",r.mode==="diff"&&!r.diffItems.length?await Ue(a):await a.refresh(),!0}if(e==="roster-toggle-diff-item"&&t.diffId){const r=Q();return s.checked?r.selectedDiffIds.add(t.diffId):r.selectedDiffIds.delete(t.diffId),await a.refresh(),!0}if(e==="roster-select-all-diffs"){const r=Q();for(const n of r.diffItems)r.selectedDiffIds.add(n.id);return await a.refresh(),!0}if(e==="roster-apply-selected-diffs")return await Ms(a),!0;if(e==="roster-save-column-remap"){const r=Q();if(r.mappingDraft){const n=Number.parseInt(_("remapStuNoCol")?.value||"0",10),o=Number.parseInt(_("remapFirstCol")?.value||"1",10),i=Number.parseInt(_("remapLastCol")?.value||"-1",10),l=Number.parseInt(_("remapGroupCol")?.value||"-1",10);r.mappingDraft={...r.mappingDraft,studentNoCol:n,firstNameCol:o,lastNameCol:i>=0?i:void 0,groupCol:l>=0?l:void 0},r.mode="diff",await Ue(a),await As(a)}return!0}if(e==="roster-submit-one-time"){const r=_("oneTimeStuNo")?.value||"",n=_("oneTimeStuName")?.value||"",o=_("oneTimeStuGroup")?.value||"";return await Bs(r,n,o,a),!0}return!1}function Ks(e,t){const s=X();if(!s.isOpen)return;s.searchQuery=e.value;const a=e.selectionStart??e.value.length;t.refresh().then(()=>{const r=_("takeStudentSearchInput");r&&(r.focus(),r.setSelectionRange(a,a))})}function fe(e){if(e.selectedRows.size===0){e.startCell=null,e.endCell=null;return}const t=Array.from(e.selectedRows),{lastCol:s}=Re(e.previewGrid,500);e.startCell={row:Math.min(...t),col:0},e.endCell={row:Math.max(...t),col:s}}function Ys(e,t,s){const a=[];for(let n=0;n<=s;n++)String((e.previewGrid[n]||[])[t]??"").trim()!==""&&a.push(n);if(!a.length)return;const r=a.every(n=>e.selectedRows.has(n));for(const n of a)r?e.selectedRows.delete(n):e.selectedRows.add(n)}async function zs(e,t,s,a,r){if(e==="wizard-set-row-mode"&&(t.mode==="range"||t.mode==="single"))return s.rowPickMode=t.mode,s.rangeAnchorRow=null,await r.refresh(),!0;if(e==="wizard-select-all-range"){a();const{lastRow:n}=Re(s.previewGrid,500);s.usedSelectAll=!0,s.rowPickMode="single",s.rangeAnchorRow=null;for(let o=0;o<=n;o++)s.selectedRows.add(o);return s.hasHeaderRow=!0,fe(s),await r.refresh(),!0}if(e==="wizard-reset-range")return s.selectedRows.clear(),s.rangeAnchorRow=null,s.startCell=null,s.endCell=null,s.usedSelectAll=!1,await r.refresh(),!0;if(e==="wizard-pick-row-header"&&t.row!==void 0){a();const n=Number.parseInt(t.row,10);return s.selectedRows.has(n)?s.selectedRows.delete(n):s.selectedRows.add(n),s.rangeAnchorRow=null,fe(s),s.selectedRows.has(0)||(s.hasHeaderRow=!1),await r.refresh(),!0}if(e==="wizard-pick-col-header"&&t.col!==void 0){a();const n=Number.parseInt(t.col,10),{lastRow:o}=Re(s.previewGrid,500);return Ys(s,n,o),s.rangeAnchorRow=null,fe(s),s.selectedRows.has(0)||(s.hasHeaderRow=!1),await r.refresh(),!0}if(e==="wizard-pick-cell"&&t.row!==void 0){a();const n=Number.parseInt(t.row,10);if(s.rowPickMode==="single")s.selectedRows.has(n)?s.selectedRows.delete(n):s.selectedRows.add(n),s.rangeAnchorRow=null;else if(s.rangeAnchorRow===null)s.rangeAnchorRow=n,s.selectedRows.add(n);else{const o=Math.min(s.rangeAnchorRow,n),i=Math.max(s.rangeAnchorRow,n);for(let l=o;l<=i;l++)s.selectedRows.add(l);s.rangeAnchorRow=null}return fe(s),s.selectedRows.has(0)||(s.hasHeaderRow=!1),await r.refresh(),!0}return!1}function ca(e){const t=F(e.startCell,e.endCell),s=Xt(e.grid,t,e.hasHeaderRow,e.includeBottomRows,e.selectedRows),a=(e.fixedGroupName||"").trim()||"Genel Grup",r=e.studentNoCol>=0,n=[];for(const{sheetRowNumber:o,cells:i}of s){const l=(i[e.firstNameCol]||"").trim(),d=e.lastNameCol!==void 0&&e.lastNameCol>=0?(i[e.lastNameCol]||"").trim():"",c=d?`${l} ${d}`.trim():l;if(!r&&!c)continue;const u=`row_${o}`,p=r?(i[e.studentNoCol]||"").trim():`OGR-${o}`,m=e.labelCol!==void 0&&e.labelCol>=0?(i[e.labelCol]||"").trim():"",k=(e.groupCol!==void 0&&e.groupCol>=0?(i[e.groupCol]||"").trim():"")||a;n.push({rowKey:u,sheetRowNumber:o,studentNo:p,fullName:c,label:m||void 0,groupName:k,excluded:e.excludedRowKeys.has(u)})}return n}function we(e){const t=e.filter(i=>!i.excluded),s=new Set,a=new Set,r=new Set,n=new Map;for(const i of t){if(!i.studentNo){s.add(i.rowKey);continue}const l=n.get(i.studentNo);l?(a.add(i.studentNo),r.add(l),r.add(i.rowKey)):n.set(i.studentNo,i.rowKey)}let o;return t.length===0?o="Aktarılacak en az 1 öğrenci satırı bulunmalıdır.":s.size>0?o=`${s.size} satırda Öğrenci No boş. Eksik satırları ✕ ile çıkarabilir veya Öğrenci No sütununu "Yok" seçebilirsiniz.`:a.size>0&&(o=`Tekrarlanan Öğrenci No tespit edildi (${Array.from(a).slice(0,5).join(", ")}). Her öğrencinin numarası benzersiz olmalıdır.`),{isValid:!o,activeItems:t,emptyStudentNoRowKeys:s,duplicateStudentNos:a,duplicateRowKeys:r,errorMessage:o}}function st(e,t){const s=[...e];return t==="kaynak_sira"?s:t==="alfabetik"?s.sort((a,r)=>a.fullName.localeCompare(r.fullName,"tr-TR")):s.sort((a,r)=>a.studentNo.localeCompare(r.studentNo,"tr-TR",{numeric:!0}))}function bt(e,t){const s=new Map;for(const a of e){const r=a.groupName.trim()||"Genel Grup",n=a.fullName.trim()||`Öğrenci ${a.studentNo}`,o=a.label?`${n} [${a.label}]`:n,i=s.get(r)||[];i.push({studentNo:a.studentNo.trim(),fullName:o,status:"aktif"}),s.set(r,i)}return Array.from(s.entries()).map(([a,r])=>({name:a,students:st(r,t)}))}function ua(e,t=101){const s=e.split(/\r?\n/).map(n=>n.trim()).filter(Boolean);let a=t;const r=[];for(const n of s){const o=/^([A-Za-z0-9_-]{1,16})(?:\s*[\t;,|-]\s*|\s+)(.+)$/.exec(n);o&&/\d/.test(o[1]||"")?r.push({studentNo:(o[1]||"").trim(),fullName:(o[2]||"").trim()}):r.push({studentNo:String(a++),fullName:n})}return r}function Fs(e){const t=e.split(/[\r\n,;]+/).map(a=>a.trim().toLowerCase()).filter(Boolean),s=new Set;for(const a of t)a.includes("@")&&a.includes(".")&&s.add(a);return Array.from(s)}function Us(e,t,s){if(t(),e.errorMsg="",e.step===1){if(e.step1Phase==="intro"){e.step1Phase="name";return}if(!e.notebookName){e.errorMsg="Lütfen yoklamalar tablosuna bir ad verin.";return}e.step2Phase="intro",e.step=2;return}if(e.step===2){if(!e.fixedGroupName){e.errorMsg="Lütfen bu yoklamaya bir ad verin.";return}e.manualGroups[0]&&(e.manualGroups[0].name=e.fixedGroupName),e.sourceFileId&&e.previewGrid.length>0?(e.path="pathA",e.step=5):e.step=3;return}if(e.step===3){if(e.path==="choose"){e.errorMsg="Lütfen öğrencileri nasıl ekleyeceğinizi seçin.";return}e.step=4;return}if(e.path==="pathA"){if(e.step===5){if(!(e.selectedRows.size>0||!!(e.startCell&&e.endCell))||e.rangeAnchorRow!==null){e.errorMsg="Lütfen tablodan öğrenci satırlarını seçin.";return}e.selectedRows.size>0&&(!e.startCell||!e.endCell)&&fe(e);const r=F(e.startCell,e.endCell);e.firstNameCol=Math.max(r.startCol,Math.min(e.firstNameCol,r.endCol)),e.lastNameCol=Math.min(e.firstNameCol+1,r.endCol),e.namePickPhase="first",e.step=5.5;return}if(e.step===9){const a=we(s());if(!a.isValid){e.errorMsg=a.errorMessage||"Öğrenci listesini kontrol edin.";return}}e.step>=6&&e.step<=13&&(e.step+=1);return}if(e.step===4){const a=e.manualGroups.find(n=>n.id===e.activeManualGroupId)||e.manualGroups[0];if(a&&e.manualPasteDraft){const n=ua(e.manualPasteDraft,101);a.students=n.map((o,i)=>({id:`stu_${i+1}`,studentNo:o.studentNo,fullName:o.fullName}))}if(e.manualGroups.reduce((n,o)=>n+o.students.length,0)===0){e.errorMsg="Lütfen en az 1 öğrenci satırı yapıştırın.";return}e.step=5}}function pa(){return{isOpen:!1,path:"choose",step:1,isBusy:!1,errorMsg:"",notebookName:"",createdNotebookId:"",appendToNotebookId:"",step1Phase:"intro",step2Phase:"intro",sourceFileId:"",sourceFileName:"",sourceMimeType:"",tempConvertedSheetId:"",sourceTabs:[],selectedTabName:"",previewGrid:[],usedSelectAll:!1,rowPickMode:"range",rangeAnchorRow:null,selectedRows:new Set,startCell:null,endCell:null,hasHeaderRow:!0,includeBottomRows:!1,keepSourceLink:!0,showAdvanced:!1,studentNoCol:-1,nameMode:"single",namePickPhase:"first",firstNameCol:0,lastNameCol:1,labelCol:-1,groupMode:"fixed",groupCol:-1,fixedGroupName:"",currentBlockGroupName:"",stagedBlocks:[],excludedRowKeys:new Set,showExcludeList:!1,extrasPhase:"ask",extrasExpanded:!1,importLegacyHistory:!1,legacyHistoryCols:new Set,legacyPresentTokens:"+, var, v, p, 1, evet, ✓",legacyAbsentTokens:"-, yok, y, a, 0, hayır",legacyExcusedTokens:"i, izinli, izin, r, raporlu",sortMode:"kaynak_sira",courseTagsInput:"",shares:[],shareRoleDraft:"writer",readyPhase:"ask",shareEmailDraft:"",manualGroups:[{id:"grp_1",name:"9-A",students:[]}],activeManualGroupId:"grp_1",manualPasteDraft:""}}function We(){return{phase:"ask",fileId:"",fileName:"",mimeType:"",tabs:[],tabName:"",grid:[],startRow:null,endRow:null,hasHeader:!1,primaryKeyCol:-1}}function nt(e){return e.extraSources||(e.extraSources={originalGrid:e.previewGrid,originalEndCol:e.endCell?.col??0,sources:[],draft:We()}),e.extraSources}function ma(e){e.extraSources&&(e.previewGrid=e.extraSources.originalGrid,e.endCell&&(e.endCell.col=e.extraSources.originalEndCol),e.extraSources=void 0)}function fa(e){if(e.selectedRows.size)return[...e.selectedRows].sort((a,r)=>a-r).filter(a=>!(e.hasHeaderRow&&a===e.startCell?.row));if(!e.startCell||!e.endCell)return[];const t=Math.min(e.startCell.row,e.endCell.row),s=Math.max(e.startCell.row,e.endCell.row);return Array.from({length:s-t+1},(a,r)=>t+r).filter(a=>!(e.hasHeaderRow&&a===t))}function ya(e){if(e.path!=="pathA"||!e.importLegacyHistory||!e.legacyHistoryCols.size||!e.startCell||!e.endCell)return new Map;const t=F(e.startCell,e.endCell);return ps({grid:e.previewGrid,headerRowIndex:t.startRow,dataStartRowIndex:e.hasHeaderRow?t.startRow+1:t.startRow,dataEndRowIndex:e.includeBottomRows?e.previewGrid.length-1:t.endRow,studentNoCol:e.studentNoCol,groupCol:e.groupMode==="column"?e.groupCol:void 0,fixedGroupName:e.groupMode==="fixed"?e.fixedGroupName||e.notebookName:void 0,historyColIndices:Array.from(e.legacyHistoryCols).sort((s,a)=>s-a),symbolMap:ds(e.legacyPresentTokens,e.legacyAbsentTokens,e.legacyExcusedTokens),excludedRowKeys:e.excludedRowKeys,selectedRows:e.selectedRows,selectionEndRowIndex:t.endRow})}async function kt(e,t,s,a){const r=new Map;s.forEach((n,o)=>{const i=a[o];i?.length&&r.set(n.name,i)}),r.size&&await ms(e,t,s,r)}function js(e){if(typeof document>"u")return;const t=m=>document.getElementById(m)?.value.trim()??null,s=t("wizNotebookName");s!==null&&(e.notebookName=s);const a=t("wizFixedGroupName")??t("wizCurrentGroupName");a!==null&&(e.fixedGroupName=a,e.currentBlockGroupName=a);const r=t("wizCourseTagsInput");r!==null&&(e.courseTagsInput=r);const n=t("wizLegacyPresent");n!==null&&(e.legacyPresentTokens=n);const o=t("wizLegacyAbsent");o!==null&&(e.legacyAbsentTokens=o);const i=t("wizLegacyExcused");i!==null&&(e.legacyExcusedTokens=i);const l=t("wizManualGroupNameInput"),d=e.manualGroups.find(m=>m.id===e.activeManualGroupId)||e.manualGroups[0];d&&l&&(d.name=l);const c=t("wizPasteStudentsText");c!==null&&(e.manualPasteDraft=c);const u=typeof document<"u"?document.getElementById("wizReadyShareEmail"):null;u&&(e.shareEmailDraft=u.value.trim());const p=document.getElementById("wizAdvancedDetails");p&&(e.showAdvanced=p.open)}function Vs(e,t){const s=new Map,a=[...e.stagedBlocks.map(r=>({items:r.items,generated:r.generatedIds===!0})),{items:t.filter(r=>!r.excluded),generated:e.studentNoCol<0}];for(const r of a)for(const n of r.items){const o=n.studentNo.trim();if(s.has(o)&&(r.generated||s.get(o)))return o;s.set(o,!!(s.get(o)||r.generated))}return null}function qs(e){if(e.path!=="pathA")return null;if(e.importLegacyHistory&&e.studentNoCol<0)return"Eski yoklamaları aktarmak için öğrenci numarası sütununu seçin.";if(!e.keepSourceLink)return null;if(e.appendToNotebookId)return"Mevcut tabloya eklenen yoklama için kaynak bağlantısı saklanamıyor. Geri dönüp tek seferlik aktarımı seçin.";if(e.studentNoCol<0)return"Listeyi sonradan güvenle güncellemek için öğrenci numarası sütunu seçin. Numara yoksa geri dönüp bağlantıyı kapatın.";if(e.stagedBlocks.length)return"Birden fazla yoklamanın kaynak bağlantısı henüz ayrı ayrı saklanamıyor. Geri dönüp bağlantıyı kapatın veya yoklamaları ayrı oluşturun.";if(e.excludedRowKeys.size)return"Çıkarılan öğrenciler kaynak bağlantısında hatırlanamıyor. Geri dönüp bağlantıyı kapatın veya seçim aralığını değiştirin.";if(e.startCell&&e.endCell&&e.selectedRows.size){const t=Math.abs(e.endCell.row-e.startCell.row)+1;if(e.selectedRows.size!==t)return"Ayrı ayrı seçilen satırlar kaynak bağlantısında hatırlanamıyor. Kesintisiz bir aralık seçin veya bağlantıyı kapatın."}return null}function Ws(e){const t=new Map;return e.map(s=>{const a=(t.get(s.name)||0)+1;return t.set(s.name,a),a===1?s:{...s,name:`${s.name} (${a})`}})}function Js(e,t){if(e.path==="pathA"){const r=qs(e);if(r)return{error:r};if(Vs(e,t))return{error:"Farklı yoklamalardaki otomatik kimlikler çakışıyor. Öğrenci numarası seçin veya yoklamaları ayrı tablolar olarak oluşturun."};const n=[],o=[];for(const l of e.stagedBlocks){const d=we(l.items);if(!d.isValid)return{error:`"${l.groupName}" listesinde hata var: ${d.errorMessage}`};const c=(l.groupMode||e.groupMode)==="fixed"?d.activeItems.map(u=>({...u,groupName:l.groupName})):d.activeItems;for(const u of bt(c,e.sortMode))o.push({name:u.name,students:u.students.map(p=>({...p,status:"aktif"}))}),n.push(l.legacySessions?.get(u.name)||[])}if(t.length>0||e.stagedBlocks.length===0){const l=we(t);if(!l.isValid)return{error:l.errorMessage||"Öğrenci listesinde doğrulama hatası var."};const d=ya(e);for(const c of bt(l.activeItems,e.sortMode))o.push({name:c.name,students:c.students.map(u=>({...u,status:"aktif"}))}),n.push(d.get(c.name)||[])}let i;if(e.keepSourceLink&&e.startCell&&e.endCell){const l=F(e.startCell,e.endCell);i={sourceFileId:e.sourceFileId,sourceFileName:e.sourceFileName,sourceMimeType:e.sourceMimeType||void 0,tabName:e.selectedTabName,startCell:l.startA1,endCell:l.endA1,includeBottomRows:e.includeBottomRows,hasHeaderRow:e.hasHeaderRow,studentNoCol:e.studentNoCol,firstNameCol:e.firstNameCol,lastNameCol:e.nameMode==="split"?e.lastNameCol:void 0,labelCol:e.labelCol>=0?e.labelCol:void 0,groupCol:e.groupMode==="column"?e.groupCol:void 0,fixedGroupName:e.groupMode==="fixed"?e.fixedGroupName||e.notebookName:void 0,additionalSources:e.extraSources?.sources.length?e.extraSources.sources:void 0},e.hasHeaderRow&&(i.primaryHeaders=ea(i,e.previewGrid,l.startRow))}return{payload:{groups:Ws(o),sourceMapping:i,legacyByGroup:n}}}const s=e.manualGroups.filter(r=>r.students.length>0);return s.length?{payload:{groups:s.map(r=>({name:r.name,students:st(r.students.map(n=>({studentNo:n.studentNo,fullName:n.fullName,status:"aktif"})),e.sortMode).map(n=>({...n,status:"aktif"}))}))}}:{error:"En az 1 öğrenci grubu oluşturmalısınız."}}async function Zs(e,t,s,a){e.errorMsg="";const r=t.getState().session.accessToken,n=Js(e,s);if(n.error||!n.payload){e.errorMsg=n.error||"Öğrenci listesi hazırlanamadı.",await t.refresh();return}const o=e.courseTagsInput.split(",").map(i=>i.trim()).filter(Boolean);e.isBusy=!0,await t.refresh();try{if(e.appendToNotebookId){const c=t.getState(),p=(c.classes.notebooks||[]).find(v=>v.fileId===e.appendToNotebookId);if(!p)throw new Error("Hedef yoklamalar tablosu bulunamadı.");const m=c.classes.groups||[],y=new Set(m.map(v=>v.sheetId)),k=new Set(m.map(v=>v.name.toLocaleLowerCase("tr-TR"))),b=Math.max(200,...m.map(v=>v.sheetId)),g=n.payload.groups.map((v,I)=>{let E=v.name,A=2;for(;k.has(E.toLocaleLowerCase("tr-TR"));)E=`${v.name} (${A++})`;k.add(E.toLocaleLowerCase("tr-TR"));const Y=b+I+1;return{yoklamaId:`yoklama_${Y}_${Date.now()}_${I}`,sheetId:Y,name:E,students:v.students,sessionHeaders:[],sessionColumns:[],totalColumns:se}}),$=[...m,...g];await _e(r,p.fileId,y,$,p.meta),await kt(r,p.fileId,g,n.payload.legacyByGroup||[]),a(),de($,t);const S=p.name.replace(/^eYoklama\s*[—-]\s*/i,"");e.isBusy=!1,e.isOpen=!1,e.appendToNotebookId="",w(`${g.length} yoklama "${S}" tablosuna eklendi!`),await t.refresh();return}const i=await ts(r,{notebookName:e.notebookName,groups:n.payload.groups,meta:{sortMode:e.sortMode,courseTags:o,sourceMapping:n.payload.sourceMapping}});await kt(r,i.notebook.fileId,i.groups,n.payload.legacyByGroup||[]);const l=t.getState().classes.notebooks||[],d=[i.notebook,...l.filter(c=>c.fileId!==i.notebook.fileId)];q(d),Ze(i.notebook.fileId),a(),de(i.groups,t,{notebooks:d,activeNotebookId:i.notebook.fileId}),e.isBusy=!1,e.createdNotebookId=i.notebook.fileId,e.readyPhase="ask",e.shareEmailDraft="",e.step=e.path==="pathA"?15:6,w(`"${i.notebook.name}" hazır!`)}catch(i){e.isBusy=!1,e.errorMsg=i instanceof Error?i.message:"Yoklamalar tablosu oluşturulamadı."}await t.refresh()}function Qs(e){const t=!!e?.isBusy;return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrencileri nereden alalım?</h2>
        <p class="muted tiny" style="margin:0">Öğrenci listeni eklemek için sana en kolay gelen yolu seç.</p>
      </div>

      <div class="ios-option-list" style="gap:12px">
        <button
          type="button"
          class="ios-option-card ${t?"loading":""}"
          data-action="wizard-pick-source-sheet"
          ${t?"disabled":""}
        >
          <div class="ios-option-copy">
            <span class="onboarding-eyebrow">Hazır Tablo · Yalnızca Okunur</span>
            <strong class="ios-option-title">
              ${t?"Tablo Açılıyor…":"Google E-Tablo’dan Seç"}
            </strong>
            <span class="ios-option-sub">Google Drive’dan mevcut listeni seç</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>

        <button
          type="button"
          class="ios-option-card"
          data-action="wizard-choose-path"
          data-path="pathB"
          ${t?"disabled":""}
        >
          <div class="ios-option-copy">
            <span class="onboarding-eyebrow">Hızlı Giriş</span>
            <strong class="ios-option-title">Kendim Yazayım / Yapıştırayım</strong>
            <span class="ios-option-sub">İsimleri alt alta yapıştırarak hemen başla</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `}function Xs(e){const t=e.manualGroups.find(s=>s.id===e.activeManualGroupId)||e.manualGroups[0];return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrencileri alt alta yapıştır</h2>
        <p class="muted tiny" style="margin:0">Her satıra numara ve isim yaz (Örn: 101 Ayşe Yılmaz).</p>
      </div>

      <div class="field">
        <label for="wizManualGroupNameInput">Sınıf / Grup Adı</label>
        <input
          type="text"
          id="wizManualGroupNameInput"
          autocomplete="off"
          value="${f(t?.name||"9-A")}"
          placeholder="Örn: 9-A…"
        />
      </div>

      <div class="field">
        <label for="wizPasteStudentsText">Öğrenci Listesi</label>
        <textarea
          id="wizPasteStudentsText"
          rows="6"
          placeholder="101 Ayşe Yılmaz&#10;102 Ali Kaya&#10;103 Zeynep Demir"
        >${f(e.manualPasteDraft)}</textarea>
      </div>

      ${t&&t.students.length>0?`<div class="notice success tiny">${t.students.length} öğrenci eklendi.</div>`:""}

      <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `}function en(e){const t=e.manualGroups.find(a=>a.id===e.activeManualGroupId)||e.manualGroups[0],s=t?.students||[];return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Son kontrol</h2>
        <p class="muted tiny tabular-nums" style="margin:0">
          <strong>${f(e.notebookName)}</strong> · ${f(t?.name||"9-A")} (${s.length} öğrenci)
        </p>
      </div>

      <div class="ios-review-list">
        ${s.map(a=>`
          <div class="row between share-chip-row">
            <span><strong>${f(a.studentNo)}</strong> · ${f(a.fullName)}</span>
            <button
              type="button"
              class="btn danger small"
              data-action="wizard-remove-manual-student"
              data-student-id="${f(a.id)}"
              aria-label="${f(a.fullName)} öğrencisini çıkar"
              title="Listeden Çıkar"
            >
              ✕
            </button>
          </div>
        `).join("")}
      </div>

      <button
        type="button"
        class="btn wizard-primary-cta ${e.isBusy?"loading":""}"
        data-action="wizard-submit-create"
        ${e.isBusy?"disabled":""}
      >
        ${e.isBusy?"Kaydediliyor…":e.appendToNotebookId?"Bitir ve Tabloya Ekle":"Bitir ve Tabloyu Oluştur"}
      </button>
    </div>
  `}function tn(e){const t=e.step===1&&e.step1Phase==="intro"||!!e.appendToNotebookId&&e.step===2,s=e.path==="pathA"?e.step>=15:e.path==="pathB"&&e.step>=6;return`<div class="row between">
    ${t||s?"<span></span>":`<button type="button" class="btn secondary small" data-action="wizard-prev-step" ${e.isBusy?"disabled":""}>← Geri</button>`}
    <span class="tiny muted">${e.path==="pathA"&&e.step>=15?"Tamamlandı ✓":"Kurulum"}</span>
  </div>`}function an(e){const t=e.notebookName.trim()||"Yoklamalar Tablosu",s=e.step1Phase==="name",a=s?"mini-dimmed":"",r=`
    <div class="mini-sheet-mockup" aria-hidden="true">
      <div class="mini-sheet-topbar ${s?"glow":""}">
        <span>📊</span>
        <span id="wizMiniSheetTopTitle">${f(t)}</span>
      </div>
      <div class="mini-sheet-grid-hint ${s?"mini-dimmed":""}">
        <div class="mini-grid-bar" style="width:72%"></div>
        <div class="mini-grid-bar" style="width:54%"></div>
      </div>
      <div class="mini-sheet-tabs">
        
        <span class="mini-tab ${a}">Matematik</span>
        <span class="mini-tab ${a}">Türkçe</span>
        <span class="mini-tab ${a}">Edebiyat</span>
      </div>
    </div>
  `;return s?`
    <div class="stack wizard-focus-stage">
      ${r}
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Yoklamalar tablosuna ne ad verelim?</h2>
        <p class="muted tiny" style="margin:0">Kurum veya dönem adı yazabilirsin.</p>
      </div>
      <div class="field">
        <label for="wizNotebookName" class="visually-hidden">Yoklamalar Tablosu Adı</label>
        <input type="text" id="wizNotebookName" name="wizNotebookName" class="wizard-hero-input" autocomplete="off" value="${f(e.notebookName)}" placeholder="Örn: İBKK 2026 Bahar…" enterkeyhint="next" required />
      </div>
      <button type="button" class="btn wizard-primary-cta ${e.isBusy?"loading":""}" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `:`
      <div class="stack wizard-focus-stage">
        ${r}
        <p id="wizTitle" style="margin:0;line-height:1.5;font-size:0.95rem">
          eYoklama, Google E-Tablolar ile çalışır. Bir tablonun içinde farklı sayfalar bulunur. Yoklamalarını tek tabloda, ayrı sayfalarda toplarız. Şimdi Google Drive’ında bir tablo oluşturup yoklamalarını ekleyeceğiz.
        </p>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step1-ack">
          Anladım, Devam Et
        </button>
      </div>
    `}function ha(e,t){return t?.sources.length?e.map(s=>{const a=t.sources.find(n=>s.colIndex>=n.outputStartCol&&s.colIndex<n.outputStartCol+x);if(!a)return s;const r=`${H(s.colIndex-a.outputStartCol)} · ${a.sourceFileName}`;return{...s,letter:r,headerLabel:`Sütun ${r}`}}):e}function sn(e,t,s,a,r){const n=x*(1+(r?.sources.length||0)),o=Math.min(n,Math.max(0,...t.map(l=>e[l]?.length||0)));return Array.from({length:o},(l,d)=>{const c=[...new Set(t.map(y=>String(e[y]?.[d]??"").trim()).filter(Boolean))].slice(0,3);if(!c.length)return"";const u=r?.sources.find(y=>d>=y.outputStartCol&&d<y.outputStartCol+x),p=u?.sourceFileName||a,m=u?d-u.outputStartCol:d;return`<button type="button" class="ios-option-card" data-action="${s}" data-col="${d}"><span class="ios-option-copy"><strong class="ios-option-title">${f(p)} · Sütun ${H(m)}</strong><span class="ios-option-sub">${f(c.join(" · "))}</span></span><span class="ios-chevron" aria-hidden="true">›</span></button>`}).join("")||'<p class="notice">Seçili satırlarda dolu sütun bulunamadı.</p>'}function nn(e){const t=nt(e),s=t.draft;if(s.phase==="ask"){const l=t.sources.map(d=>`<li>${f(d.sourceFileName)} · ${f(d.tabName)}</li>`).join("");return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Öğrencilerin başka bir tabloda bilgisi var mı?</h2>
      <p class="muted tiny">Varsa tabloyu ekle. Aynı öğrencileri iki tabloda da bulunan, değişmeyen ve benzersiz bir bilgiyle eşleştireceğiz.</p>
      ${l?`<ul>${l}</ul><p class="muted tiny">Satır seçimine geri dönersen ek tabloları yeniden seçmen gerekir.</p>`:""}
      <button type="button" class="btn wizard-primary-cta" data-action="wizard-extra-pick" ${e.isBusy?"disabled":""}>${l?"Başka Tablo Ekle":"Başka Tablo Seç"}</button>
      <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extra-done" ${e.isBusy?"disabled":""}>${l?"Devam Et":"Hayır, Devam Et"}</button></div>`}if(s.phase==="tabs")return`<div class="stack wizard-focus-stage"><span class="muted tiny">${f(s.fileName)}</span><h2 id="wizTitle" class="wizard-hero-question">Bilgiler hangi sayfada?</h2><div class="ios-option-list">${s.tabs.map(l=>`<button type="button" class="ios-option-card" data-action="wizard-extra-tab" data-tab-title="${f(l.title)}" ${e.isBusy?"disabled":""}><strong>${f(l.title)}</strong><span class="ios-chevron" aria-hidden="true">›</span></button>`).join("")}</div></div>`;if(s.phase==="rows"){const l=s.grid.slice(0,500),d=Math.min(x,Math.max(1,...l.map(m=>m.length))),c=Array.from({length:d},(m,y)=>`<th scope="col">${H(y)}</th>`).join(""),u=l.map((m,y)=>{const k=s.startRow!==null&&(s.endRow===null?y===s.startRow:y>=Math.min(s.startRow,s.endRow)&&y<=Math.max(s.startRow,s.endRow)),b=Array.from({length:d},(g,$)=>`<td>${f(String(m[$]??"")||"·")}</td>`).join("");return`<tr class="range-row ${k?"in-range":""}"><th scope="row" class="row-num-col"><button type="button" class="btn secondary small" data-action="wizard-extra-row" data-row="${y}" aria-pressed="${k}">${y+1}</button></th>${b}</tr>`}).join("");return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Ek tablodaki öğrenci satırlarını seç</h2><p class="muted tiny">İlk ve son satırın numarasına dokun. Tabloda aşağı ve yana kaydırabilirsin. İlk 500 satır gösterilir.</p><div class="range-guide-bar" role="status">${s.startRow===null?"Önce ilk satırı seç.":s.endRow===null?"Şimdi son satırı seç.":`Satır ${Math.min(s.startRow,s.endRow)+1} → ${Math.max(s.startRow,s.endRow)+1}`}</div><div tabindex="0" role="region" aria-label="Ek tablo satırları" class="table-wrapper range-grid-wrapper"><table class="range-grid-table"><thead><tr><th scope="col">Satır</th>${c}</tr></thead><tbody>${u}</tbody></table></div>
      ${s.endRow!==null?`<button type="button" class="btn secondary" data-action="wizard-extra-header" aria-pressed="${s.hasHeader}">İlk satır başlık: ${s.hasHeader?"Evet":"Hayır"}</button>`:""}
      <button type="button" class="btn wizard-primary-cta" data-action="wizard-extra-rows-next" ${s.endRow===null?"disabled":""}>Devam Et</button></div>`}const a=s.phase==="primary-key",r=s.startRow??0,n=s.endRow??r,o=a?fa(e):Array.from({length:Math.abs(n-r)+1},(l,d)=>Math.min(r,n)+d).filter(l=>!(s.hasHeader&&l===Math.min(r,n))),i=a?e.sourceFileName:s.fileName;return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">${a?t.sources.length?"Seçtiğin tablolardaki ortak bilgiyi seç":"İlk tablodaki ortak bilgiyi seç":"Ek tablodaki aynı bilgiyi seç"}</h2><p class="muted tiny">Her öğrencide benzersiz, iki tabloda birebir aynı ve değişmeyen bir bilgi seç. İsim veya satır sırası seçme; değişmeyen bir öğrenci kodu gibi bir bilgi kullan.</p><div class="ios-option-list scrollable">${sn(a?e.previewGrid:s.grid,o,a?"wizard-extra-primary-key":"wizard-extra-additional-key",i,a?t:void 0)}</div></div>`}function je(e,t,s){const a=e.filter(r=>r.samples.length>0&&!(s&&s.has(r.colIndex)));return a.length?`
    <div class="sheet-col-grid">
      ${a.map(r=>{const n=r.samples.slice(0,3).map(o=>`<div class="sheet-col-cell">${f(o)}</div>`).join("");return`
            <button
              type="button"
              class="sheet-col-card"
              data-action="${f(t)}"
              data-col="${r.colIndex}"
            >
              <div class="sheet-col-head">
                <span>Sütun ${f(r.letter)}</span>
                <span class="ios-chevron" aria-hidden="true">›</span>
              </div>
              ${n}
            </button>
          `}).join("")}
    </div>
  `:'<div class="notice tiny">Seçilen satırlarda uygun sütun bulunamadı. Lütfen satır aralığını kontrol edin.</div>'}function vt(e){return e==="single"?`
      <table class="mini-sheet-table" aria-hidden="true">
        <thead><tr><th>A</th><th class="mini-hl">B</th><th>C</th></tr></thead>
        <tbody>
          <tr><td>1A</td><td class="mini-hl">Ahmet Yılmaz</td><td>101</td></tr>
          <tr><td>1B</td><td class="mini-hl">Mehmet Demir</td><td>102</td></tr>
        </tbody>
      </table>
    `:`
    <table class="mini-sheet-table" aria-hidden="true">
      <thead><tr><th>A</th><th class="mini-hl">B</th><th class="mini-hl">C</th></tr></thead>
      <tbody>
        <tr><td>1A</td><td class="mini-hl">Ahmet</td><td class="mini-hl">Yılmaz</td></tr>
        <tr><td>1B</td><td class="mini-hl">Mehmet</td><td class="mini-hl">Demir</td></tr>
      </tbody>
    </table>
  `}function rn(e){const t=e.startCell||{row:0,col:0},s=e.endCell||{row:Math.min(e.previewGrid.length-1,20),col:4},a=F(t,s),r=ha(Qt(e.previewGrid,a,e.hasHeaderRow,e.selectedRows.size>0?e.selectedRows:void 0),e.extraSources);if(e.step===6)return`
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Tablonda ad ve soyad nasıl yazıyor?</h2>
          <p class="muted tiny" style="margin:0">Tablona en uygun düzeni seç.</p>
        </div>

        <div class="ios-option-list" style="gap:12px">
          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-choose-name-mode"
            data-mode="single"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Tek Sütunda Birlikte</span>
              <span class="ios-option-sub">Ad ve soyad aynı hücrede yazıyor.</span>
              ${vt("single")}
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>

          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-choose-name-mode"
            data-mode="split"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Ad ve Soyad Ayrı Sütunlarda</span>
              <span class="ios-option-sub">Ad bir sütunda, soyad yan sütunda duruyor.</span>
              ${vt("split")}
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;if(e.step===7){const o=e.nameMode==="split"&&e.namePickPhase==="last",i=r.find(c=>c.colIndex===e.firstNameCol)?.letter||"",l=e.nameMode==="single"?"İsim (Ad Soyad) sütununu seç":o?"Soyad sütununu seç":"Ad sütununu seç",d=o?new Set([e.firstNameCol]):void 0;return`
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">${l}</h2>
          <p class="muted tiny" style="margin:0">
            ${o?`Ad için <strong>Sütun ${f(i)}</strong> seçildi. Şimdi soyad sütununa tıkla.`:e.nameMode==="split"?"Sonraki adımda soyad sütununu seçeceksin.":"Tablodaki örnek kayıtlara bakıp doğru sütuna dokun."}
          </p>
        </div>

        ${je(r,"wizard-pick-name-col",d)}
      </div>
    `}if(e.step===8.5){const o=new Set([e.firstNameCol,...e.nameMode==="split"?[e.lastNameCol]:[],e.labelCol]);return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Öğrenci numarası hangi sütunda?</h2>
      <p class="muted tiny">Numara varsa sütununu seç. Yoksa bu listeyi tek seferlik aktarabilirsin.</p>
      ${je(r,"wizard-pick-studentno-col",o)}
      <button type="button" class="btn secondary" data-action="wizard-initial-no-skip">Numara yok</button></div>`}const n=new Set(e.nameMode==="split"?[e.firstNameCol,e.lastNameCol]:[e.firstNameCol]);return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          Öğrencilerin yanında bir bilgi gösterilsin mi?
        </h2>
        <p class="muted tiny" style="margin:0">Herhangi bir sütunu etiket olarak seçebilirsin. Liste bölünmez.</p>
      </div>

      ${je(r,"wizard-pick-label-col",n)}

      <button type="button" class="btn secondary" data-action="wizard-skip-label-col">
        Gerek yok, atla
      </button>
    </div>
  `}const on={"source-sync":{title:"Kaynak tablonla bu bağlantı açık kalsın mı?",body:"Sen kendi bilgisayarından Google E-Tablonu açarsın; elle yeni bir öğrenci eklersin, silersin veya adını değiştirirsin → sonra eYoklama’da istersen bu değişiklikler önüne gelir, onaylarsan yoklaman da güncellenir."},"bottom-rows":{title:"Listenin altına yeni kişi eklenirse onu da al",body:"Seçtiğin son satırın hemen altına yeni öğrenci yazarsan onu da dahil edelim mi? (Altında başka sınıf bloğu varsa Hayır de.)"},"sort-mode":{title:"Öğrenci Sıralaması",body:"Tablodaki sıra okul listendeki mevcut dizilişi korur. Alfabetik (A–Z) ise isimleri harf sırasına göre dizerek hızlı arama sağlar."},"split-groups":{title:"Farklı sınıfları ayrı yoklamalara böl",body:"Listende 1A ve 1B gibi şubeler tek sütunda yazıyorsa her şubeye ayrı yoklama sayfası açabilir veya hepsini tek listede tutup sadece yanına etiket koyabilirsin."},"legacy-import":{title:"Eski yoklama geçmişini aktar",body:"Mevcut Google E-Tablonda daha önce alınmış + / - / i sütunları varsa onları tarih geçmişin olarak tek seferde içeri alabilirsin."},"student-no":{title:"Öğrenci No sütunu",body:"Her öğrencinin okul numarası varsa isim değişikliğinde veya sınıf transferinde öğrenci geçmişi kaybolmadan takip edilir. Yoksa otomatik numara üretilir."}};function $e(e,t="kaynak_sira"){if(e==="source-sync")return`
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-sync-stage">
          <div class="pref-mini-doc">
            <div class="pref-mini-doc-head">Senin Tablon</div>
            <div class="pref-mini-row">+ Yeni öğrenci eklendi</div>
            <div class="pref-mini-row pref-anim-new">✎ İsim değişti</div>
          </div>
          <div class="pref-sync-arrow">→</div>
          <div class="pref-mini-doc pref-mini-doc-target">
            <div class="pref-mini-doc-head">eYoklama (Onayına gelir)</div>
            <div class="pref-mini-row">101 Ayşe Yılmaz</div>
            <div class="pref-mini-row pref-anim-arrive">✓ Onayladın, güncellendi</div>
          </div>
        </div>
      </div>
    `;if(e==="bottom-rows")return`
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-bottom-stage">
          <div class="pref-bottom-box">
            <div class="pref-mini-row">Satır 1 · Ayşe Yılmaz</div>
            <div class="pref-mini-row">Satır 2 · Ali Kaya</div>
            <div class="pref-mini-row">Satır 3 · Mehmet Can <span class="pref-tag-last">Son seçili</span></div>
            <div class="pref-mini-row pref-anim-expand">+ Satır 4 · Yeni Öğrenci (Otomatik dahil)</div>
          </div>
        </div>
      </div>
    `;if(e==="split-groups")return`
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-sync-stage">
          <div class="pref-mini-doc">
            <div class="pref-mini-doc-head">Tek Liste (1A, 1B)</div>
            <div class="pref-mini-row">1A · Ayşe</div>
            <div class="pref-mini-row">1B · Mehmet</div>
          </div>
          <div class="pref-sync-arrow">→</div>
          <div class="pref-mini-doc pref-mini-doc-target">
            <div class="pref-mini-doc-head">Ayrı Sekmeler</div>
            <div class="pref-mini-row pref-anim-arrive">[ 1A ] · Ayşe</div>
            <div class="pref-mini-row pref-anim-arrive">[ 1B ] · Mehmet</div>
          </div>
        </div>
      </div>
    `;if(e==="legacy-import")return`
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-sync-stage">
          <div class="pref-mini-doc">
            <div class="pref-mini-doc-head">Eski Sütunlar</div>
            <div class="pref-mini-row">12.11: Var / Yok</div>
            <div class="pref-mini-row">19.11: + / -</div>
          </div>
          <div class="pref-sync-arrow">→</div>
          <div class="pref-mini-doc pref-mini-doc-target">
            <div class="pref-mini-doc-head">eYoklama Geçmişi</div>
            <div class="pref-mini-row pref-anim-arrive">12.11: + / -</div>
            <div class="pref-mini-row pref-anim-arrive">19.11: + / -</div>
          </div>
        </div>
      </div>
    `;if(e==="student-no")return`
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-bottom-box" style="border-color:rgba(59,130,246,0.45);background:rgba(59,130,246,0.06)">
          <div class="pref-mini-row"><span>101 · Ayşe Yılmaz</span><span class="pref-tag-last">Sabit No</span></div>
          <div class="pref-mini-row pref-anim-new"><span>102 · Mehmet Can</span><span class="pref-tag-last">Takip Kolay</span></div>
        </div>
      </div>
    `;const s=t==="alfabetik";return`
    <div class="pref-guide-visual" aria-hidden="true">
      <div class="pref-sort-stage">
        <div class="pref-mini-doc ${s?"":"pref-sort-active"}">
          <div class="pref-mini-doc-head">Tablodaki sıra</div>
          <div class="pref-mini-row">1. Zeynep Demir</div>
          <div class="pref-mini-row">2. Ahmet Yılmaz</div>
          <div class="pref-mini-row">3. Burak Kaya</div>
        </div>
        <div class="pref-mini-doc ${s?"pref-sort-active":""}">
          <div class="pref-mini-doc-head">Alfabetik (A–Z)</div>
          <div class="pref-mini-row">A · Ahmet Yılmaz</div>
          <div class="pref-mini-row">B · Burak Kaya</div>
          <div class="pref-mini-row">Z · Zeynep Demir</div>
        </div>
      </div>
    </div>
  `}function ln(e){const t=on[e];return`
    <div
      class="pref-help-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefHelpTitle"
    >
      <div class="pref-help-modal card stack" style="gap:14px">
        <div class="row between" style="gap:10px">
          <h3 id="prefHelpTitle" style="margin:0;font-size:1.02rem;font-weight:750">
            ${f(t.title)}
          </h3>
          <button
            type="button"
            class="icon-btn ghost"
            data-action="settings-close-help-guide"
            aria-label="Kapat"
          >
            ✕
          </button>
        </div>
        ${$e(e)}
        <p class="muted tiny" style="margin:0;line-height:1.5">${f(t.body)}</p>
        <button
          type="button"
          class="btn wizard-primary-cta"
          data-action="settings-close-help-guide"
        >
          Tamam, Anladım
        </button>
      </div>
    </div>
  `}function dn(e){const t=e.stagedBlocks.length>0,s=t||!!e.appendToNotebookId||e.step2Phase==="name",a=t?"Yeni Yoklama":"İlk Yoklaman",r=e.fixedGroupName.trim()||a,n=s?"mini-dimmed":"",o=`
    <div class="mini-sheet-mockup" aria-hidden="true">
      <div class="mini-sheet-topbar ${n}">
        <span>📊</span>
        <span>${f(e.notebookName||"Yoklamalar Tablosu")}</span>
      </div>
      <div class="mini-sheet-grid-hint ${n}">
        <div class="mini-grid-bar" style="width:72%"></div>
        <div class="mini-grid-bar" style="width:54%"></div>
      </div>
      <div class="mini-sheet-tabs">
        <span class="mini-tab ${n}">Öğrenci Özeti</span>
        <span
          id="wizMiniTabActiveName"
          class="mini-tab active ${s?"glow":""}"
          data-fallback="${f(a)}"
        >${f(r)}</span>
        <span class="mini-tab ${n}">+ Yeni Sekme</span>
      </div>
    </div>
  `;if(!s)return`
      <div class="stack wizard-focus-stage">
        ${o}
        <p id="wizTitle" style="margin:0;line-height:1.5;font-size:0.95rem">
          <strong>${f(e.notebookName||"Yoklamalar Tablosu")}</strong> tek bir Google E-Tablo dosyan olacak. Her sınıf/ders yoklaman içinde ayrı bir sekme olarak duracak.
        </p>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step2-ack">
          Anladım, Devam Et
        </button>
      </div>
    `;const i=t?`<div class="row" style="gap:6px;flex-wrap:wrap">
        ${e.stagedBlocks.map(l=>`<span class="pill" style="color:var(--green)">✓ ${f(l.groupName)} · ${l.items.length}</span>`).join("")}
      </div>`:"";return`
    <div class="stack wizard-focus-stage">
      ${o}
      ${i}

      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          ${t?"Sıradaki yoklamanın adı ne olsun?":"Bu yoklamanın adı ne olsun?"}
        </h2>
      </div>

      <div class="field">
        <label for="wizCurrentGroupName" class="visually-hidden">Yoklama Adı</label>
        <input
          type="text"
          id="wizCurrentGroupName"
          name="wizCurrentGroupName"
          class="wizard-hero-input"
          autocomplete="off"
          value="${f(e.fixedGroupName)}"
          placeholder="Örn: EDEBİYAT 1, 10-A Matematik…"
          enterkeyhint="next"
          required
        />
      </div>

      <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `}function cn(e,t,s,a){const r=e.filter(d=>d.samples.length>0||d.colIndex===t),o=r.length+0>=6?"scrollable":"",i="",l=r.map(d=>{const c=d.colIndex===t,u=d.headerLabel.startsWith(`${d.letter} — `)?`Sütun ${d.letter} · ${d.headerLabel.slice(d.letter.length+3)}`:`Sütun ${d.letter}`;return`
        <button
          type="button"
          class="ios-option-card ${c?"selected":""}"
          data-action="wizard-pick-col"
          data-field="${f(s)}"
          data-col="${d.colIndex}"
          aria-pressed="${c}"
        >
          <div class="ios-option-copy">
            <span class="ios-option-title">${f(u)}</span>
            ${d.sampleText?`<span class="ios-option-sub">${f(d.sampleText)}</span>`:""}
          </div>
          <span class="ios-check-circle" aria-hidden="true">${c?"✓":""}</span>
        </button>
      `}).join("");return`<div class="ios-option-list ${o}">${i}${l}</div>`}function un(e){const t=e.fixedGroupName||e.notebookName||"Yoklama";if(e.step===4){const a=e.sourceTabs.length>=6?"scrollable":"";return`
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <span class="tiny muted">${f(e.sourceFileName)}</span>
          <h2 id="wizTitle" class="wizard-hero-question">
            Bu dosyada <strong>${f(t)}</strong> öğrencileri hangi sayfada?
          </h2>
        </div>

        <div class="ios-option-list ${a}">
          ${e.sourceTabs.map(r=>`
            <button
              type="button"
              class="ios-option-card ${e.isBusy?"loading":""}"
              data-action="wizard-choose-tab"
              data-tab-title="${f(r.title)}"
              ${e.isBusy?"disabled":""}
            >
              <div class="ios-option-copy">
                <strong class="ios-option-title">${f(r.title)}</strong>
                <span class="ios-option-sub tabular-nums">${r.rowCount} satır</span>
              </div>
              <span class="ios-chevron" aria-hidden="true">›</span>
            </button>
          `).join("")}
        </div>
      </div>
    `}const s=e.rangeAnchorRow===null&&(e.selectedRows.size>0||!!(e.startCell&&e.endCell));return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <div class="row between">
          <span class="tiny muted">${f(e.selectedTabName)}</span>
        </div>
        <h2 id="wizTitle" class="wizard-hero-question">${f(t)} öğrencilerini seç</h2>
      </div>

      <p class="muted tiny">Tabloda aşağı ve yana kaydırabilirsin. Önizlemede istemediğin öğrencileri çıkarabilirsin.</p>
      ${vs(e.previewGrid,e.startCell,e.endCell,e.hasHeaderRow,e.includeBottomRows,{selectedRows:e.selectedRows,rowPickMode:e.rowPickMode,rangeAnchorRow:e.rangeAnchorRow})}

      <button
        type="button"
        class="btn wizard-primary-cta"
        data-action="wizard-next-step"
        ${s?"":"disabled"}
      >
        ${e.stagedBlocks.length>0?"Önizlemeye Geç":"Devam Et"}
      </button>
    </div>
  `}function pn(e,t){if(e.extrasPhase==="legacy"){const s=t.map(a=>{const r=e.legacyHistoryCols.has(a.colIndex);return`
          <button
            type="button"
            class="ios-segmented-btn ${r?"active":""}"
            style="border:1px solid ${r?"var(--accent)":"var(--line)"};padding:6px 10px"
            data-action="wizard-toggle-legacy-col"
            data-col="${a.colIndex}"
            aria-pressed="${r}"
          >
            ${f(a.headerLabel)}
          </button>
        `}).join("");return`
      <div class="stack wizard-focus-stage">
        ${$e("legacy-import")}
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Eski yoklama (+ / - / i) sütunlarını içeri aktaralım mı?</h2>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Tablonda daha önce alınmış tarih sütunları varsa başlangıç geçmişin olarak alabilirsin.
          </p>
        </div>
        ${e.extrasExpanded?`<div class="stack" style="gap:8px">
                <span class="tiny muted" style="font-weight:750">Aktarılacak geçmiş sütunlarını seç:</span>
                <div class="row" style="gap:6px;flex-wrap:wrap">${s}</div>
                <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-legacy-next">
                  Seçilenleri Aktar ve Devam Et
                </button>
              </div>`:`<div class="stack" style="gap:10px">
                <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-legacy-no">
                  Hayır, Temiz Başla (Önerilen)
                </button>
                <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extras-legacy-expand">
                  Evet, Eski Sütunları Seç
                </button>
              </div>`}
      </div>
    `}if(e.extrasPhase==="studentNo"){const s=t.filter(a=>a.samples.length>0);return`
      <div class="stack wizard-focus-stage">
        ${$e("student-no")}
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Tablonda Öğrenci No sütunu var mı?</h2>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Numara varsa sütununu seç. Numara yoksa listeyi tek seferlik aktarabilirsin; kaynakla güvenli güncelleme için numara gerekir.
          </p>
        </div>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-studentno-skip">
          Numara yok
        </button>
        ${s.length?`<div class="stack" style="gap:6px">
                <span class="tiny muted" style="font-weight:750">Varsa Öğrenci No sütununa dokun:</span>
                ${cn(s,e.studentNoCol,"extras-studentNoCol")}
              </div>`:""}
      </div>
    `}return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          Eski yoklamaları aktarmak ister misin?
        </h2>
        <p class="muted tiny" style="margin:0;line-height:1.45">
          Çoğu liste için varsayılan ayarlar yeterlidir.
        </p>
      </div>
      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-skip">
          Geç, Gerek Yok
        </button>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extras-start">
          Evet, Tek Tek Göster
        </button>
      </div>
    </div>
  `}function mn(e){const t=e.notebookName.trim()||"Yoklamalar Tablosu",s=[...e.stagedBlocks.map(o=>o.groupName),...e.fixedGroupName.trim()?[e.fixedGroupName.trim()]:[]],a=s.length>0?s:["İlk Yoklaman"],r=a.length,n=e.isBusy?"Kaydediliyor…":e.appendToNotebookId?`Hayır, Tabloya Ekle${r>1?` (${r})`:""}`:`Hayır, Tabloyu Oluştur${r>1?` (${r})`:""}`;return`
    <div class="stack wizard-focus-stage">
      <div class="mini-sheet-mockup" aria-hidden="true">
        <div class="mini-sheet-topbar mini-dimmed">
          <span>📊</span>
          <span>${f(t)}</span>
        </div>
        <div class="mini-sheet-grid-hint mini-dimmed">
          <div class="mini-grid-bar" style="width:72%"></div>
          <div class="mini-grid-bar" style="width:54%"></div>
        </div>
        <div class="mini-sheet-tabs">
          <span class="mini-tab mini-dimmed">Öğrenci Özeti</span>
          ${a.map(o=>`<span class="mini-tab mini-dimmed">${f(o)}</span>`).join("")}
          <span class="mini-tab active glow">+ Yeni Yoklama</span>
        </div>
      </div>

      <h2 id="wizTitle" class="wizard-hero-question">Tabloya bir yoklama daha eklemek ister misin?</h2>

      <div class="stack" style="gap:10px">
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="wizard-add-another-block"
          ${e.isBusy?"disabled":""}
        >
          + Yeni Yoklama Ekle
        </button>
        <button
          type="button"
          class="btn wizard-primary-cta ${e.isBusy?"loading":""}"
          data-action="wizard-submit-create"
          ${e.isBusy?"disabled":""}
        >
          ${n}
        </button>
      </div>
    </div>
  `}function fn(e){return e.step===10?`
      <div class="stack wizard-focus-stage">
        ${$e("source-sync")}
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Kaynak tablonla bu bağlantı açık kalsın mı?</h2>
          <p class="muted tiny" style="margin:0;line-height:1.5">
            Bağlı kalırsa değişiklikleri inceleyip onaylayabilirsin; bunun için öğrenci numarası gerekir. Seçtiğin son satırın altındaki yeni öğrenciler, başka listelerle karışma riski nedeniyle otomatik eklenmez; sınır güvenle belirlenemiyor.
          </p>
          ${e.hasHeaderRow?"":'<p class="muted tiny">Başlık seçilmediği için sütunların yer değiştirmesi algılanamayabilir. Kaynak tablodaki sütun sırasını koru.</p>'}
        </div>
        <div class="stack" style="gap:10px">
          <button
            type="button"
            class="btn wizard-primary-cta"
            data-action="wizard-pick-source-link"
            data-val="true"
          >
            Evet, Bağlı Kalsın (Önerilen)
          </button>
          <button
            type="button"
            class="btn secondary wizard-primary-cta"
            data-action="wizard-pick-source-link"
            data-val="false"
          >
            Hayır, Tek Seferlik Olsun
          </button>
        </div>
      </div>
    `:`
    <div class="stack wizard-focus-stage">
      ${$e("sort-mode",e.sortMode)}
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrenciler hangi sırayla görünsün?</h2>
        <p class="muted tiny" style="margin:0;line-height:1.45">
          Yoklama alırken isimlerin sıralanma şeklini seç. İstersen Ayarlar’dan değiştirebilirsin.
        </p>
      </div>
      <div class="stack" style="gap:10px">
        <button
          type="button"
          class="btn wizard-primary-cta"
          data-action="wizard-pick-sort-next"
          data-sort="kaynak_sira"
        >
          Tablodaki sıra (Önerilen)
        </button>
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="wizard-pick-sort-next"
          data-sort="alfabetik"
        >
          Alfabetik (A–Z)
        </button>
        ${e.studentNoCol>=0?`<button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-pick-sort-next" data-sort="ogrenci_no">
          Öğrenci numarası
        </button>`:""}
      </div>
    </div>
  `}function wt(e){const t=e.shares.length?`<div class="stack" style="gap:6px">
        ${e.shares.map(s=>`
          <div class="row between share-chip-row">
            <span><strong>${f(s.email)}</strong> · ${s.role==="writer"?"Yoklama Alabilir":"Sadece İzleyebilir & Çıktı Alabilir"}</span>
          </div>
        `).join("")}
      </div>`:"";if(e.readyPhase==="email")return`
      <div class="stack wizard-focus-stage">
        <h2 id="wizTitle" class="wizard-hero-question">Hocanın Google e-posta adresini yaz</h2>
        <div class="field">
          <label for="wizReadyShareEmail" class="visually-hidden">Hoca Google e-posta adresi</label>
          <input
            type="email"
            id="wizReadyShareEmail"
            class="wizard-hero-input"
            value="${f(e.shareEmailDraft)}"
            placeholder="hoca@gmail.com…"
            autocomplete="email"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="next"
          />
        </div>
        <div class="stack" style="gap:10px">
          <button type="button" class="btn wizard-primary-cta" data-action="wizard-ready-submit-email">
            Devam Et
          </button>
          <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-back">
            ← Geri
          </button>
        </div>
      </div>
    `;if(e.readyPhase==="role")return`
      <div class="stack wizard-focus-stage">
        <h2 id="wizTitle" class="wizard-hero-question">${f(e.shareEmailDraft)} bu tabloda ne yapabilsin?</h2>
        <div class="ios-option-list" style="gap:10px">
          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-ready-pick-role"
            data-role="writer"
          >
            <div class="ios-option-copy">
              <strong class="ios-option-title">Yoklama Alabilir</strong>
              <span class="ios-option-sub">Sınıfa girip yoklama alabilir ve PDF/Excel çıktı alabilir.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-ready-pick-role"
            data-role="reader"
          >
            <div class="ios-option-copy">
              <strong class="ios-option-title">Sadece İzleyebilir &amp; Çıktı Alabilir</strong>
              <span class="ios-option-sub">Yoklama alma yetkisi yoktur; sadece gelen/gelmeyenleri görür ve PDF/rapor çıkarır.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-back">
          ← Geri
        </button>
      </div>
    `;if(e.readyPhase==="confirm"){const s=e.shareRoleDraft==="reader"?"Sadece İzleyebilir & Çıktı Alabilir":"Yoklama Alabilir";return`
      <div class="stack wizard-focus-stage">
        <h2 id="wizTitle" class="wizard-hero-question">Hoca eklemeyi onayla</h2>
        <div class="ios-preview-card" style="gap:6px">
          <strong>${f(e.shareEmailDraft)}</strong>
          <span class="muted tiny">${s}</span>
        </div>
        <div class="stack" style="gap:10px">
          <button
            type="button"
            class="btn wizard-primary-cta ${e.isBusy?"loading":""}"
            data-action="wizard-ready-confirm-add"
            ${e.isBusy?"disabled":""}
          >
            ${e.isBusy?"Ekleniyor…":"Hocayı Ekle ✓"}
          </button>
          <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-back" ${e.isBusy?"disabled":""}>
            ← Geri
          </button>
        </div>
      </div>
    `}return e.readyPhase==="another"?`
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <span class="onboarding-eyebrow" style="color:var(--green)">✓ Hoca eklendi!</span>
          <h2 id="wizTitle" class="wizard-hero-question">Başka bir hoca daha eklemek ister misin?</h2>
        </div>
        ${t}
        <div class="stack" style="gap:10px">
          <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-start-add">
            + Başka Hoca Ekle
          </button>
          <button type="button" class="btn wizard-primary-cta" data-action="wizard-finish-start">
            Tamam, Yoklamaya Başla
          </button>
        </div>
      </div>
    `:`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <span class="onboarding-eyebrow" style="color:var(--green)">✓ Hazır!</span>
        <h2 id="wizTitle" class="wizard-hero-question">Tablon hazır!</h2>
        <p class="muted tiny" style="margin:0;line-height:1.45">
          Yoklama alabilecek hocaların e-posta adreslerini şimdi mi ekleyeceksin? (İstersen sonra Ayarlar'dan da ekleyebilirsin.)
        </p>
      </div>
      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-ready-start-add">
          Şimdi Hoca Ekle
        </button>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-finish-start">
          Sonra Eklerim, Yoklamaya Başla
        </button>
      </div>
    </div>
  `}function $t(){return`
    <div class="grid onboarding-grid">
      <article class="card onboarding-card stack" style="justify-content:space-between">
        <div class="stack" style="gap:6px">
          <h3 style="margin:0;font-size:1.15rem">+ Yeni Yoklama Oluştur</h3>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Sıfırdan yeni bir yoklamalar tablosu oluşturmak veya mevcut öğrenci listenizi yüklemek istiyorsanız buraya tıklayın.
          </p>
        </div>
        <button type="button" class="btn wizard-primary-cta" data-action="open-create-wizard">
          + Yeni Yoklama Oluştur
        </button>
      </article>

      <article class="card onboarding-card stack" style="justify-content:space-between">
        <div class="stack" style="gap:6px">
          <h3 style="margin:0;font-size:1.15rem">Bir Tabloya Hoca Olarak Katıl</h3>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Başka bir hocanın sizinle paylaştığı yoklamalar tablosuna katılıp yoklama almak istiyorsanız buraya tıklayın.
          </p>
        </div>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="connect-shared-notebook">
          Bir Tabloya Hoca Olarak Katıl
        </button>
      </article>
    </div>
  `}function ga(e){const t=e.fixedGroupName||e.notebookName||"Grup 1",s=e.startCell||{row:0,col:0},a=e.endCell||{row:Math.min(e.previewGrid.length-1,20),col:4},r=F(s,a),n=e.selectedRows.size>0?e.selectedRows:void 0,o=ha(Qt(e.previewGrid,r,e.hasHeaderRow,n),e.extraSources),i=e.startCell&&e.endCell?ca({grid:e.previewGrid,startCell:e.startCell,endCell:e.endCell,hasHeaderRow:e.hasHeaderRow,includeBottomRows:e.includeBottomRows,studentNoCol:e.studentNoCol,firstNameCol:e.firstNameCol,lastNameCol:e.nameMode==="split"?e.lastNameCol:void 0,labelCol:e.labelCol>=0?e.labelCol:void 0,groupCol:e.groupMode==="column"?e.groupCol:void 0,fixedGroupName:e.groupMode==="fixed"?t:void 0,excludedRowKeys:e.excludedRowKeys,selectedRows:n}):[],l=we(i),c=e.stagedBlocks.reduce((m,y)=>m+y.items.length,0)+l.activeItems.length;let u=e.stagedBlocks.length+(l.activeItems.length>0?1:0);e.groupMode==="column"&&(u=new Set([...e.stagedBlocks.flatMap(y=>y.items.map(k=>k.groupName)),...l.activeItems.map(y=>y.groupName)]).size);const p=e.stagedBlocks.length?`<div class="row" style="gap:6px;flex-wrap:wrap">
        ${e.stagedBlocks.map(m=>`<span class="pill" style="color:var(--green)">✓ ${f(m.groupName)} · ${m.items.length} öğrenci</span>`).join("")}
      </div>`:"";return{cols:o,candidates:i,validation:l,totalStudents:c,attendanceCount:Math.max(1,u),stagedPillsHtml:p}}function yn(e){const{candidates:t,validation:s,totalStudents:a,stagedPillsHtml:r}=ga(e),n=e.fixedGroupName.trim()||e.notebookName.trim()||"Yoklama",o=t.filter(d=>d.excluded).length,i=`
    <p class="muted tiny">Tüm öğrencileri görmek için aşağı kaydırın; sütunlar için yana kaydırın.</p>
    <div tabindex="0" role="region" aria-label="Öğrenci önizlemesi" class="table-wrapper range-grid-wrapper">
      <table class="range-grid-table">
        <thead><tr><th scope="col">Öğrenci No</th><th scope="col">Ad Soyad</th><th scope="col">Etiket</th></tr></thead>
        <tbody>${s.activeItems.map(d=>`<tr><td>${e.studentNoCol>=0?f(d.studentNo||"—"):"—"}${s.emptyStudentNoRowKeys.has(d.rowKey)?' <span class="tiny">(Numara eksik)</span>':s.duplicateRowKeys.has(d.rowKey)?' <span class="tiny">(Numara tekrarlı)</span>':""}</td><td>${f(d.fullName)}</td><td>${f(d.label||"—")}</td></tr>`).join("")}</tbody>
      </table>
    </div>`,l=e.showExcludeList?`
      <div class="ios-review-list">
        ${t.map(d=>`
          <div class="row between share-chip-row ${d.excluded?"row-excluded":""}">
            <div>
              ${d.label?`<span class="label-chip">${f(d.label)}</span>`:""}<strong>${f(d.fullName||"—")}</strong> <span class="muted tiny">Satır ${d.sheetRowNumber}${e.studentNoCol>=0?` · ${f(d.studentNo||"Numara eksik")}`:""}</span>
            </div>
            <button
              type="button"
              class="btn ${d.excluded?"secondary":"danger"} small"
              data-action="wizard-toggle-exclude-row"
              data-row-key="${f(d.rowKey)}"
              aria-label="${f(d.fullName||"Satır")} ${d.excluded?"geri al":"çıkar"}"
            >
              ${d.excluded?"+":"✕"}
            </button>
          </div>
        `).join("")}
      </div>
    `:"";return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <div class="row between" style="gap:8px">
          <h2 id="wizTitle" class="wizard-hero-question">${f(n)} Yoklaman böyle görünecek</h2>
          <span class="pill tabular-nums">${a} öğrenci</span>
        </div>
      </div>

      ${r}
      ${i}
      ${s.isValid?"":`<div class="notice error tiny" role="alert">${f(s.errorMessage||"")}</div>`}

      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
          Harika, Onayla
        </button>
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="wizard-toggle-exclude-panel"
          aria-expanded="${e.showExcludeList?"true":"false"}"
        >
          Listeden Kişi Çıkar${o>0?` (${o})`:""}
        </button>
        ${l}
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-prev-step">
          ← Geri Dönüp Düzenle
        </button>
      </div>
    </div>
  `}function hn(e){let t="";return e.step===1?t=an(e):e.step===2?t=dn(e):e.step===3||e.path==="choose"?t=Qs(e):e.path==="pathB"?e.step===4?t=Xs(e):e.step===5?t=en(e):t=wt(e):e.step===5.5?t=nn(e):e.step===4||e.step===5?t=un(e):e.step>=6&&e.step<=8.5?t=rn(e):e.step===9?t=yn(e):e.step>=10&&e.step<=12?t=fn(e):e.step===13?t=pn(e,ga(e).cols):e.step===14?t=mn(e):t=wt(e),`
    <section class="stack wizard-shell" aria-labelledby="wizTitle">
      ${tn(e)}
      ${e.errorMsg?`<div class="notice error" role="alert" aria-live="polite">${f(e.errorMsg)}</div>`:""}
      ${t}
    </section>
  `}let h=pa();function re(){return h}function rt(e){if(h.tempConvertedSheetId&&e){const t=h.tempConvertedSheetId;h.tempConvertedSheetId="",Ut(e,t)}}function ye(e){rt(e),h=pa()}function O(){js(h)}async function ba(e,t){const s=t.getState().session.accessToken,a=h.tempConvertedSheetId||h.sourceFileId;if(!(!s||!a||!e)){h.isBusy=!0,h.errorMsg="",h.selectedTabName=e,await t.refresh();try{const r=await Le(s,a,e,"A1:AZ2000");if(!r.length)throw new Error("Seçilen sayfa boş görünüyor.");h.previewGrid=r,h.usedSelectAll=!1,h.rowPickMode="range",h.rangeAnchorRow=null,h.selectedRows.clear(),h.startCell=null,h.endCell=null,h.hasHeaderRow=!1,h.excludedRowKeys.clear(),h.step=5}catch(r){h.errorMsg=r instanceof Error?r.message:"Sayfa okunamadı."}finally{h.isBusy=!1}}}async function gn(e,t){const s=t.getState().session.accessToken;rt(s),h.path="pathA",h.sourceFileId=e.id,h.sourceFileName=e.name,h.sourceMimeType=e.mimeType,h.errorMsg="",h.notebookName||(h.notebookName=e.name.replace(/\.xlsx$/i,"").replace(/^eYoklama\s*[—-]\s*/i,"")),h.isBusy=!0,await t.refresh();try{e.mimeType===Kt&&(h.tempConvertedSheetId=await Ft(s,e.id,e.name));const a=h.tempConvertedSheetId||e.id,r=await Pe(s,a);if(!r.length)throw new Error("Seçilen dosyada görünür bir sayfa bulunamadı.");h.sourceTabs=r,r.length===1?await ba(r[0].title,t):(h.selectedTabName=r[0].title,h.isBusy=!1,h.step=4)}catch(a){h.isBusy=!1,h.errorMsg=a instanceof Error?a.message:"Dosya okunamadı."}}function ot(){const e=h.fixedGroupName||h.notebookName||"Grup 1";return!h.startCell||!h.endCell?[]:ca({grid:h.previewGrid,startCell:h.startCell,endCell:h.endCell,hasHeaderRow:h.hasHeaderRow,includeBottomRows:h.includeBottomRows,studentNoCol:h.studentNoCol,firstNameCol:h.firstNameCol,lastNameCol:h.nameMode==="split"?h.lastNameCol:void 0,labelCol:h.labelCol>=0?h.labelCol:void 0,groupCol:h.groupMode==="column"?h.groupCol:void 0,fixedGroupName:h.groupMode==="fixed"?e:void 0,excludedRowKeys:h.excludedRowKeys,selectedRows:h.selectedRows.size>0?h.selectedRows:void 0})}function bn(){O(),h.errorMsg="";const e=ot(),t=we(e);if(!t.isValid){h.errorMsg=t.errorMessage||"Geçerli öğrenci satırı bulunamadı.";return}const s=h.fixedGroupName||h.notebookName||`Yoklama ${h.stagedBlocks.length+1}`;h.stagedBlocks.push({id:`blk_${Date.now()}_${h.stagedBlocks.length}`,groupName:s,items:t.activeItems,groupMode:h.groupMode,generatedIds:h.studentNoCol<0,legacySessions:ya(h)}),ma(h),h.fixedGroupName="",h.currentBlockGroupName="",h.usedSelectAll=!1,h.rowPickMode="range",h.rangeAnchorRow=null,h.selectedRows.clear(),h.startCell=null,h.endCell=null,h.excludedRowKeys.clear(),h.showExcludeList=!1,h.extrasPhase="ask",h.extrasExpanded=!1,h.importLegacyHistory=!1,h.legacyHistoryCols.clear(),h.step2Phase="name",h.step=2,w(`"${s}" eklendi. Sıradaki yoklamaya ad ver.`)}async function kn(e){Us(h,O,ot)}async function vn(e){O();const t=h.path==="pathA"?ot():[];await Zs(h,e,t,()=>{rt(e.getState().session.accessToken)})}function wn(e,t,s){const a=s==="+"?"mark-present":s==="i"?"mark-excused":"mark-absent",r=s==="+"?"Var (+)":s==="i"?"İzinli (i)":"Yok (-)";return`
    <button
      type="button"
      class="student-tap-row ${a}"
      data-action="tap-student-mark"
      data-student-no="${f(e)}"
      aria-pressed="${s!=="-"}"
    >
      <div class="student-tap-info">
        <span class="student-no-badge">${f(e)}</span>
        <strong class="student-tap-name">${f(t)}</strong>
      </div>
      <span class="student-mark-pill ${a}" aria-label="${r}">
        ${s}
      </span>
    </button>
  `}function $n(e){const{group:t,notebook:s,takeState:a}=e,r=s?s.canEdit:!0,n=s?.meta?.sortMode||"alfabetik",o=s?.meta?.courseTags||[],i=st(t.students.filter(v=>v.status==="aktif"),n),l=a.searchQuery.trim().toLocaleLowerCase("tr-TR"),d=l?i.filter(v=>v.fullName.toLocaleLowerCase("tr-TR").includes(l)||v.studentNo.toLocaleLowerCase("tr-TR").includes(l)):i;let c=0,u=0,p=0;for(const v of i){const I=a.marksByStudentNo[v.studentNo]||"-";I==="+"?c++:I==="i"?p++:u++}const m=i.length>0&&c===i.length,y=Ge().length,k=Zt(a.dateTimeLocal||new Date),b=a.lastSavedRecordId?`
      <div class="notice success row between post-save-bar" role="status">
        <strong>Kaydedildi ✓</strong>
        <div class="row" style="gap:6px">
          <button
            type="button"
            class="btn small"
            data-action="copy-single-attendance"
            data-attendance-id="${f(a.lastSavedRecordId)}"
          >
            WhatsApp’a Kopyala
          </button>
          <button
            type="button"
            class="btn secondary small"
            data-action="download-single-pdf"
            data-attendance-id="${f(a.lastSavedRecordId)}"
          >
            PDF İndir
          </button>
        </div>
      </div>
    `:"",g=a.needsTokenRefresh?`
      <div class="notice error row between" role="alert">
        <span>Oturum süresi doldu. Yoklamanız cihazda korundu.</span>
        <button type="button" class="btn small" data-action="refresh-token-and-save">
          Oturumu Yenile ve Kaydet
        </button>
      </div>
    `:"",$=y>0?`
      <div class="notice row between" role="status">
        <span>Bekleyen ${y} çevrimdışı yoklama var.</span>
        <button type="button" class="btn secondary small" data-action="flush-offline-queue">
          Şimdi Gönder
        </button>
      </div>
    `:"",S=p>0?`${c} Var, ${u} Yok, ${p} İzinli`:`${c} Var, ${u} Yok`;return`
    <section class="stack" style="gap:12px" aria-labelledby="takeGroupTitle">
      <div class="card stack" style="padding:12px 14px;gap:10px">
        <div class="row between">
          <div class="row" style="gap:10px">
            <button type="button" class="btn secondary small" data-action="close-take-attendance">
              ← Geri
            </button>
            <h2 id="takeGroupTitle" style="margin:0;font-size:1.15rem">${f(t.name)}</h2>
          </div>

          <div class="row" style="gap:6px">
            <button
              type="button"
              class="pill"
              style="cursor:pointer"
              data-action="take-toggle-date-pill"
              title="Tarih ve saati düzenle"
            >
              ${f(k)}
            </button>
            <button
              type="button"
              class="pill"
              style="cursor:pointer"
              data-action="take-toggle-course-pill"
            >
              ${a.courseName?f(a.courseName):"+ Ders/Not"}
            </button>
          </div>
        </div>

        ${a.showDatePicker?`<div class="field">
                <label for="takeDateTimeInput" class="tiny muted">Yoklama Tarihi ve Saati</label>
                <input
                  type="datetime-local"
                  id="takeDateTimeInput"
                  value="${f(a.dateTimeLocal)}"
                  style="min-height:40px;padding:7px 10px"
                />
              </div>`:""}

        ${a.showCourseInput?`<div class="field">
                <label for="takeCourseInput" class="tiny muted">Ders veya Kısa Not</label>
                <input
                  type="text"
                  id="takeCourseInput"
                  list="takeCourseTagsList"
                  value="${f(a.courseName)}"
                  placeholder="Örn: Matematik"
                  style="min-height:40px;padding:7px 10px"
                />
                ${o.length?`<datalist id="takeCourseTagsList">
                        ${o.map(v=>`<option value="${f(v)}"></option>`).join("")}
                      </datalist>`:""}
              </div>`:""}

        <div class="row between" style="gap:8px">
          <button
            type="button"
            class="btn secondary small"
            data-action="take-mark-all"
            data-symbol="${m?"-":"+"}"
          >
            ${m?"Tümünü Sıfırla (-)":"Tümünü Var (+)"}
          </button>

          <button
            type="button"
            class="icon-btn ghost"
            data-action="take-toggle-search-box"
            aria-label="Öğrenci ara"
            title="Öğrenci ara"
          >
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
        </div>

        ${a.showSearchInput||a.searchQuery?`<search>
                <input
                  type="search"
                  id="takeStudentSearchInput"
                  name="takeStudentSearchInput"
                  value="${f(a.searchQuery)}"
                  placeholder="Öğrenci adı veya numarası ara..."
                  aria-label="Öğrenci ara"
                  autocorrect="off"
                  spellcheck="false"
                  style="min-height:40px;padding:8px 12px"
                />
              </search>`:""}
      </div>

      ${b}
      ${g}
      ${$}

      <div class="stack" id="takeStudentList" style="gap:7px">
        ${d.length?d.map(v=>wn(v.studentNo,v.fullName,a.marksByStudentNo[v.studentNo]||"-")).join(""):'<div class="card"><p class="muted" style="margin:0">Öğrenci bulunamadı.</p></div>'}
      </div>

      ${r?`<div style="position:sticky;bottom:10px;z-index:20">
              <button
                type="button"
                class="btn wizard-primary-cta ${a.isSaving?"loading":""}"
                style="width:100%;box-shadow:var(--shadow)"
                data-action="submit-take-attendance"
                ${a.isSaving?"disabled":""}
              >
                ${a.isSaving?"Kaydediliyor...":`Yoklamayı Kaydet · ${S}`}
              </button>
            </div>`:`<div class="notice" role="status">
              Bu defterde <strong>Görüntüleyici (Salt-Okunur)</strong> yetkiniz bulunduğu için kayıt düğmesi gizlenmiştir. Raporları <strong>Çıktı Al</strong> sekmesinden indirebilirsiniz.
            </div>`}
    </section>
  `}async function Sn(e,t,s,a){if(s.step!==5.5||!e.startsWith("wizard-extra-"))return!1;if(s.isBusy)return!0;const r=nt(s),n=r.draft,o=a.getState().session.accessToken;s.errorMsg="";try{if(e==="wizard-extra-done")s.step=6;else if(e==="wizard-extra-pick"){s.isBusy=!0;const i=Qe(o,"select-source");await a.refresh();const l=await i;if(l){if(l.id===s.sourceFileId||r.sources.some(c=>c.sourceFileId===l.id))throw new Error("Bu tablo zaten seçildi. Başka bir tablo seçin.");s.isBusy=!0,await a.refresh();const d=await Ee(o,l.id,l.mimeType,c=>Pe(o,c));if(!d.length)throw new Error("Seçilen tabloda görünür sayfa bulunamadı.");Object.assign(n,We(),{fileId:l.id,fileName:l.name,mimeType:l.mimeType,tabs:d,phase:"tabs"})}}else if(e==="wizard-extra-tab"&&t.tabTitle){if(!n.tabs.some(i=>i.title===t.tabTitle))throw new Error("Seçilen sayfa bulunamadı.");if(s.isBusy=!0,await a.refresh(),n.grid=await Ee(o,n.fileId,n.mimeType,i=>Le(o,i,t.tabTitle,"A1:AZ2000")),!n.grid.length)throw new Error("Seçilen sayfa boş.");n.tabName=t.tabTitle,n.startRow=null,n.endRow=null,n.hasHeader=!1,n.phase="rows"}else if(e==="wizard-extra-row"&&t.row!==void 0){const i=Number(t.row);if(!Number.isInteger(i)||i<0||i>=Math.min(n.grid.length,500))throw new Error("Geçerli bir satır seçin.");n.startRow===null||n.endRow!==null?(n.startRow=i,n.endRow=null,n.hasHeader=!1):n.endRow=i}else if(e==="wizard-extra-header")n.hasHeader=!n.hasHeader;else if(e==="wizard-extra-rows-next"&&n.startRow!==null&&n.endRow!==null)n.phase="primary-key";else if(e==="wizard-extra-primary-key"&&t.col!==void 0){const i=Number(t.col);if(!Number.isInteger(i)||i<0||i>=x*(r.sources.length+1))throw new Error("Geçerli bir sütun seçin.");n.primaryKeyCol=i,n.phase="additional-key"}else if(e==="wizard-extra-additional-key"&&t.col!==void 0&&n.startRow!==null&&n.endRow!==null){const i=Number(t.col);if(!Number.isInteger(i)||i<0||i>=x)throw new Error("Geçerli bir sütun seçin.");const l=Math.min(n.startRow,n.endRow),d={sourceFileId:n.fileId,sourceFileName:n.fileName,sourceMimeType:n.mimeType,tabName:n.tabName,startRow:l,endRow:Math.max(n.startRow,n.endRow),hasHeaderRow:n.hasHeader,primaryKeyCol:n.primaryKeyCol,additionalKeyCol:i,outputStartCol:x*(r.sources.length+1),primaryKeyHeader:s.hasHeaderRow&&s.startCell&&String(s.previewGrid[s.startCell.row]?.[n.primaryKeyCol]??"").trim()||void 0,columnHeaders:n.hasHeader?(n.grid[l]||[]).slice(0,x).map(p=>String(p??"").trim()):void 0},c=fa(s),u=ta(s.previewGrid,c,n.grid,d,s.hasHeaderRow?s.startCell?.row:void 0);if(u.problems.length)throw new Error(aa(u.problems));if(!("grid"in u)||!s.endCell)throw new Error("Seçilen aralık bulunamadı.");s.previewGrid=u.grid,s.endCell={...s.endCell,col:d.outputStartCol+x-1},r.sources.push(d),r.draft=We()}}catch(i){s.errorMsg=i instanceof Error?i.message:"Tablo okunamadı."}finally{s.isBusy=!1}return await a.refresh(),!0}function Nn(e){const t=nt(e).draft;t.phase==="additional-key"?t.phase="primary-key":t.phase==="primary-key"?t.phase="rows":t.phase==="rows"?t.phase="tabs":t.phase==="tabs"?t.phase="ask":(ma(e),e.step=5)}function Cn(e){e.path==="pathA"&&e.step===6?e.step=5.5:e.path==="pathA"&&e.step===5.5?Nn(e):e.path==="pathA"&&e.step===7&&e.nameMode==="split"&&e.namePickPhase==="last"?e.namePickPhase="first":e.path==="pathA"&&e.step===9?e.step=8.5:e.path==="pathA"&&e.step===8.5?e.step=8:e.path==="pathA"&&e.step===12?e.step=10:e.path==="pathA"&&e.step===13?e.extrasPhase==="studentNo"?(e.extrasPhase="legacy",e.extrasExpanded=e.importLegacyHistory):e.extrasPhase==="legacy"||e.extrasPhase==="split"?(e.extrasPhase="ask",e.extrasExpanded=!1):e.step=12:e.path==="pathA"&&e.step===5&&e.stagedBlocks.length>0?e.step=2:e.path==="pathA"&&e.step===5&&e.sourceTabs.length<=1?e.step=3:e.step===1&&e.step1Phase==="name"?e.step1Phase="intro":e.step===2&&e.stagedBlocks.length>0?e.step=14:e.step===2&&e.step2Phase==="name"&&e.stagedBlocks.length===0&&!e.appendToNotebookId?e.step2Phase="intro":e.step>1&&(e.step-=1)}async function In(e,t,s,a){if(e==="wizard-ready-start-add")return s.shareEmailDraft="",s.errorMsg="",s.readyPhase="email",await a.refresh(),!0;if(e==="wizard-ready-submit-email"){const n=((typeof document<"u"?document.getElementById("wizReadyShareEmail"):null)?.value??s.shareEmailDraft).trim();return!n||!n.includes("@")?(s.errorMsg="Geçerli bir Google e-posta adresi yaz.",await a.refresh(),!0):(s.errorMsg="",s.shareEmailDraft=n,s.readyPhase="role",await a.refresh(),!0)}if(e==="wizard-ready-pick-role"&&(t.role==="writer"||t.role==="reader"))return s.errorMsg="",s.shareRoleDraft=t.role,s.readyPhase="confirm",await a.refresh(),!0;if(e==="wizard-ready-confirm-add"){const r=s.shareEmailDraft.trim(),n=s.shareRoleDraft||"writer",o=s.createdNotebookId||a.getState().classes.activeNotebookId||"";if(!r||!r.includes("@")||!o)return s.errorMsg="Hoca eklemek için geçerli bilgi bulunamadı.",await a.refresh(),!0;s.isBusy=!0,s.errorMsg="",await a.refresh();try{await Xe(a.getState().session.accessToken,o,r,n),s.shares.some(i=>i.email===r&&i.role===n)||s.shares.push({email:r,role:n}),s.shareEmailDraft="",s.readyPhase="another",w(`${r} eklendi.`)}catch(i){s.errorMsg=i instanceof Error?i.message:"Hoca eklenemedi."}finally{s.isBusy=!1}return await a.refresh(),!0}return e==="wizard-ready-back"?(s.errorMsg="",s.readyPhase==="confirm"?s.readyPhase="role":s.readyPhase==="role"?s.readyPhase="email":s.readyPhase==="email"&&(s.readyPhase=s.shares.length>0?"another":"ask"),await a.refresh(),!0):!1}async function Tn(e,t,s,a,r,n){if(e==="wizard-step1-ack")return a.step1Phase="name",await n.refresh(),!0;if(e==="wizard-step2-ack")return a.step2Phase="name",await n.refresh(),!0;if(e==="wizard-pick-source-link")return a.errorMsg="",a.keepSourceLink=t.val==="true",a.keepSourceLink&&a.appendToNotebookId?(a.errorMsg="Bu tabloya eklenen yoklama için bağlantı saklanamıyor. Tek seferlik aktarımı seç.",await n.refresh(),!0):a.keepSourceLink&&a.studentNoCol<0?(a.errorMsg="Bağlı bir listeyi güvenle güncellemek için öğrenci numarası seçmelisin. Geri dönebilir veya tek seferlik aktarabilirsin.",await n.refresh(),!0):(a.includeBottomRows=!1,a.step=12,await n.refresh(),!0);if(e==="wizard-pick-sort-next"&&(t.sort==="kaynak_sira"||t.sort==="alfabetik"||t.sort==="ogrenci_no"))return a.sortMode=t.sort,a.extrasPhase="ask",a.extrasExpanded=!1,a.step=13,await n.refresh(),!0;if(e==="wizard-extras-skip")return a.step=14,await n.refresh(),!0;if(e==="wizard-extras-start")return a.extrasPhase="legacy",a.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-split-no")return a.groupMode="fixed",a.groupCol=-1,a.extrasPhase="legacy",a.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-split-expand")return a.extrasExpanded=!0,await n.refresh(),!0;if(e==="wizard-extras-legacy-no")return a.importLegacyHistory=!1,a.legacyHistoryCols.clear(),a.step=14,a.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-legacy-expand")return a.studentNoCol<0?(a.errorMsg="Eski yoklamaları aktarmak için geri dönüp öğrenci numarası sütunu seç.",await n.refresh(),!0):(a.importLegacyHistory=!0,a.extrasExpanded=!0,await n.refresh(),!0);if(e==="wizard-extras-legacy-next")return a.step=14,a.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-studentno-skip")return a.studentNoCol=-1,a.keepSourceLink?a.errorMsg="Numara olmadan kaynak bağlantısı güvenle güncellenemez. Geri dönüp bağlantıyı kapatabilirsin.":(a.errorMsg="",a.step=14),await n.refresh(),!0;if(e==="wizard-choose-name-mode"&&(t.mode==="single"||t.mode==="split"))return a.nameMode=t.mode,a.namePickPhase="first",a.step=7,await n.refresh(),!0;if(e==="wizard-pick-name-col"&&t.col!==void 0){const o=Number.parseInt(t.col,10);return a.nameMode==="single"?(a.firstNameCol=o,a.step=8):a.namePickPhase==="first"?(a.firstNameCol=o,a.namePickPhase="last"):(a.lastNameCol=o,a.step=8),await n.refresh(),!0}if(e==="wizard-pick-label-col"&&t.col!==void 0)return a.labelCol=Number.parseInt(t.col,10),a.step=8.5,await n.refresh(),!0;if(e==="wizard-skip-label-col")return a.labelCol=-1,a.step=8.5,await n.refresh(),!0;if(e==="wizard-pick-studentno-col"&&t.col!==void 0)return a.studentNoCol=Number.parseInt(t.col,10),a.step=9,await n.refresh(),!0;if(e==="wizard-initial-no-skip")return a.studentNoCol=-1,a.step=9,await n.refresh(),!0;if(e==="wizard-toggle-bottom-rows")return r(),a.includeBottomRows=s.tagName==="INPUT"?s.checked:!a.includeBottomRows,await n.refresh(),!0;if((e==="wizard-pick-col"||e==="wizard-map-col")&&t.field){r();const o=t.col!==void 0?t.col:s.value,i=Number.parseInt(o,10);return t.field==="extras-groupCol"?(a.groupCol=i,a.groupMode=i>=0?"column":"fixed",a.extrasPhase="legacy",a.extrasExpanded=!1):t.field==="extras-studentNoCol"?(a.errorMsg="",a.studentNoCol=i,a.step=14):t.field==="studentNoCol"?a.studentNoCol=i:t.field==="firstNameCol"?a.firstNameCol=i:t.field==="lastNameCol"?a.lastNameCol=i:t.field==="labelCol"?a.labelCol=i:t.field==="groupCol"&&(a.groupCol=i,a.groupMode=i>=0?"column":"fixed"),await n.refresh(),!0}if(e==="wizard-set-name-mode"){const o=t.mode||s.value;return(o==="single"||o==="split")&&(a.nameMode=o,await n.refresh()),!0}if(e==="wizard-toggle-source-link")return r(),a.keepSourceLink=!a.keepSourceLink,await n.refresh(),!0;if(e==="wizard-toggle-split-groups")return r(),a.groupMode==="column"?(a.groupMode="fixed",a.groupCol=-1):(a.groupMode="column",a.groupCol<0&&(a.groupCol=0)),await n.refresh(),!0;if(e==="wizard-toggle-legacy-import")return r(),a.importLegacyHistory=!a.importLegacyHistory,await n.refresh(),!0;if(e==="wizard-toggle-legacy-col"&&t.col!==void 0){r();const o=Number.parseInt(t.col,10);return a.legacyHistoryCols.has(o)?a.legacyHistoryCols.delete(o):a.legacyHistoryCols.add(o),await n.refresh(),!0}if(e==="wizard-set-sort-mode"){r();const o=t.sort||s.value;return(o==="kaynak_sira"||o==="alfabetik"||o==="ogrenci_no")&&(a.sortMode=o,await n.refresh()),!0}return e==="wizard-toggle-exclude-panel"?(a.showExcludeList=!a.showExcludeList,await n.refresh(),!0):In(e,t,a,n)}const Ve=e=>typeof document<"u"?document.getElementById(e):null;async function St(e,t,s,a){const r=re();if(e==="open-create-wizard")return ye(a.getState().session.accessToken),re().isOpen=!0,a.navigate("classes"),await a.refresh(),!0;if(e==="open-add-attendance-to-notebook"){const n=a.getState(),o=n.classes.notebooks||[],i=t.fileId||n.classes.activeNotebookId||o[0]?.fileId||"",l=o.find(c=>c.fileId===i);if(!l?.ownedByMe)return!0;ye(n.session.accessToken);const d=re();return d.isOpen=!0,d.appendToNotebookId=l.fileId,d.notebookName=l.name.replace(/^eYoklama\s*[—-]\s*/i,""),d.step2Phase="name",d.step=2,a.navigate("classes"),await a.refresh(),!0}if(e==="connect-shared-notebook")return await ks(a),!0;if(e==="switch-active-notebook"){const n=t.fileId||s.value;return n&&await at(n,a),!0}if(e==="toggle-star-group"&&t.yoklamaId){const n=new Set(a.getState().classes.starredIds||[]);n.has(t.yoklamaId)?n.delete(t.yoklamaId):n.add(t.yoklamaId);const o=Array.from(n);return Ba(o),a.setState({classes:{starredIds:o}}),await a.refresh(),!0}if(e==="wizard-close")return ye(a.getState().session.accessToken),await a.refresh(),!0;if(e==="wizard-finish-start"){const n=(a.getState().classes.groups||[])[0];return ye(a.getState().session.accessToken),n&&oa(n),await a.refresh(),!0}if(e==="wizard-share-created-now"){const o=Ve("wizReadyShareEmail")?.value.trim()||"",i=r.shareRoleDraft||"writer",l=r.createdNotebookId||a.getState().classes.activeNotebookId||"";if(!o||!o.includes("@"))return w("Geçerli bir e-posta adresi girin."),!0;try{await Xe(a.getState().session.accessToken,l,o,i),r.shares.push({email:o,role:i}),w(`${o} eklendi.`),await a.refresh()}catch(d){w(d instanceof Error?d.message:"Hoca eklenemedi.")}return!0}if(e==="wizard-choose-path"&&(t.path==="pathA"||t.path==="pathB"))return O(),r.path=t.path,r.step=4,r.errorMsg="",await a.refresh(),!0;if(e==="wizard-prev-step")return O(),r.errorMsg="",Cn(r),await a.refresh(),!0;if(e==="wizard-next-step")return await kn(),await a.refresh(),!0;if(e==="wizard-submit-create")return await vn(a),!0;if(e==="wizard-pick-source-sheet"){O();const n=a.getState().session.accessToken;try{const o=await Qe(n,"select-source");o&&await gn(o,a)}catch(o){r.errorMsg=o instanceof Error?o.message:"Kaynak dosya seçilemedi."}return await a.refresh(),!0}if(e==="wizard-pick-another-tab")return O(),r.step=4,await a.refresh(),!0;if(e==="wizard-choose-tab"&&t.tabTitle)return await ba(t.tabTitle,a),await a.refresh(),!0;if(await Sn(e,t,r,a)||await zs(e,t,r,O,a))return!0;if(e==="wizard-toggle-header-row")return r.hasHeaderRow=s.checked,await a.refresh(),!0;if(await Tn(e,t,s,r,O,a))return!0;if(e==="wizard-add-another-block")return bn(),await a.refresh(),!0;if(e==="wizard-set-share-role"){const n=t.role||s.value;return(n==="writer"||n==="reader")&&(r.shareRoleDraft=n,await a.refresh()),!0}if(e==="wizard-add-shares"){O();const n=Ve("wizShareEmailsInput");for(const o of Fs(n?.value||""))r.shares.some(i=>i.email===o)||r.shares.push({email:o,role:r.shareRoleDraft});return await a.refresh(),!0}if(e==="wizard-remove-share"&&t.email)return r.shares=r.shares.filter(n=>n.email!==t.email),await a.refresh(),!0;if(e==="wizard-toggle-exclude-row"&&t.rowKey)return r.excludedRowKeys.has(t.rowKey)?r.excludedRowKeys.delete(t.rowKey):r.excludedRowKeys.add(t.rowKey),await a.refresh(),!0;if(e==="wizard-paste-manual-students"){const n=Ve("wizPasteStudentsText"),o=r.manualGroups.find(i=>i.id===r.activeManualGroupId)||r.manualGroups[0];return!o||!n?.value.trim()||(ua(n.value,101+o.students.length).forEach((i,l)=>{o.students.some(d=>d.studentNo===i.studentNo)||o.students.push({id:`stu_${Date.now()}_${l}`,studentNo:i.studentNo,fullName:i.fullName})}),await a.refresh()),!0}if(e==="wizard-remove-manual-student"&&t.studentId){const n=r.manualGroups.find(o=>o.id===r.activeManualGroupId)||r.manualGroups[0];return n&&(n.students=n.students.filter(o=>o.id!==t.studentId),await a.refresh()),!0}return!1}let Je="";function En(e,t){Je=e.value;const s=e.selectionStart??e.value.length;t.refresh().then(()=>{const a=document.getElementById("classesGroupSearchInput");a&&(a.focus(),a.setSelectionRange(s,s))})}function Nt(e,t){const s=e.students.filter(a=>a.status==="aktif").length;return`
    <article
      class="list-card clickable"
      data-action="open-take-attendance"
      data-yoklama-id="${f(e.yoklamaId)}"
    >
      <div class="stack" style="gap:2px">
        <strong style="font-size:1.02rem">${f(e.name)}</strong>
        <span class="muted tiny">${s} öğrenci</span>
      </div>
      <button
        type="button"
        class="icon-btn ghost ${t?"star-active":""}"
        data-action="toggle-star-group"
        data-yoklama-id="${f(e.yoklamaId)}"
        aria-label="${t?"Yıldızı Kaldır":"Yıldızla"}"
        title="${t?"Yıldızı Kaldır":"Yıldızla (★)"}"
      >
        ${t?"★":"☆"}
      </button>
    </article>
  `}function Rn(e){const t=document.getElementById("classesPage");if(!t)return;const s=re();if(s.isOpen){const v=t.querySelector(".range-grid-wrapper"),I=v?v.scrollTop:0,E=v?v.scrollLeft:0;t.innerHTML=hn(s);const A=t.querySelector(".range-grid-wrapper");A&&(I>0||E>0)&&(A.scrollTop=I,A.scrollLeft=E);return}if(Q().isOpen){t.innerHTML=Rs(e);return}const r=e.getState().classes,n=r.notebooks||[],o=r.activeNotebookId||n[0]?.fileId||"",i=n.find(v=>v.fileId===o),l=r.groups||[],d=new Set(r.starredIds||[]),c=X();if(c.isOpen){const v=l.find(I=>I.yoklamaId===c.yoklamaId);if(v){t.innerHTML=$n({group:v,notebook:i,takeState:c});return}}if(r.isLoading){t.innerHTML='<div class="card stack"><p>Yoklamalar hazırlanıyor...</p><progress aria-label="Yükleniyor"></progress></div>';return}if(r.loadError){t.innerHTML=`
      <div class="stack" style="gap:16px">
        <div class="card stack" role="alert">
          <h2 class="section-title" style="margin:0">Bağlantı Sorunu</h2>
          <p class="muted" style="margin:0">${f(r.loadError)}</p>
        </div>
        ${$t()}
      </div>
    `;return}if(!n.length){t.innerHTML=`
      <div class="stack" style="gap:18px;padding-top:10px">
        <div class="stack" style="gap:4px">
          <h2 style="margin:0;font-size:1.35rem;letter-spacing:-0.03em">Hoş Geldiniz</h2>
          <p class="muted tiny" style="margin:0">Yoklama almaya başlamak için bir seçenek belirleyin.</p>
        </div>
        ${$t()}
      </div>
    `;return}const u=Je.trim().toLocaleLowerCase("tr-TR"),p=u?l.filter(v=>v.name.toLocaleLowerCase("tr-TR").includes(u)):l,m=p.filter(v=>d.has(v.yoklamaId)),y=p.filter(v=>!d.has(v.yoklamaId)),k=(i?.name||"Yoklamalar").replace(/^eYoklama\s*[—-]\s*/i,""),b=n.length>1?`
      <select
        id="activeNotebookSelect"
        name="activeNotebookSelect"
        aria-label="Yoklama defteri seç"
        data-action="switch-active-notebook"
      >
        ${n.map(v=>`<option value="${f(v.fileId)}" ${v.fileId===o?"selected":""}>${f(v.name.replace(/^eYoklama\s*[—-]\s*/i,""))}</option>`).join("")}
      </select>
    `:`<h2 style="margin:0;font-size:1.25rem;letter-spacing:-0.025em">${f(k)}</h2>`,g=l.length>3||u?`
      <search>
        <input
          type="search"
          id="classesGroupSearchInput"
          name="classesGroupSearchInput"
          value="${f(Je)}"
          placeholder="Sınıf ara..."
          aria-label="Sınıf ara"
          autocorrect="off"
          spellcheck="false"
          style="min-height:42px;padding:9px 13px"
        />
      </search>
    `:"",$=m.length?`
      <section class="stack" style="gap:8px">
        <span class="tiny muted" style="font-weight:750">★ Yıldızlı Sınıflarım</span>
        ${m.map(v=>Nt(v,!0)).join("")}
      </section>
    `:"",S=y.length?`
      <section class="stack" style="gap:8px">
        ${m.length?'<span class="tiny muted" style="font-weight:750">Tüm Sınıflar</span>':""}
        ${y.map(v=>Nt(v,!1)).join("")}
      </section>
    `:m.length?"":'<div class="card stack"><p class="muted" style="margin:0">Sınıf bulunamadı.</p></div>';t.innerHTML=`
    <div class="stack" style="gap:16px">
      ${b}
      ${g}
      ${$}
      ${S}
    </div>
  `}function P(e){const t=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(e)),s=a=>t.find(r=>r.type===a)?.value||"";return`${s("year")}-${s("month")}-${s("day")}`}function wr(e){const t=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit"}).formatToParts(new Date(e)),s=t.find(r=>r.type==="day")?.value||"",a=t.find(r=>r.type==="month")?.value||"";return`${s}
${a}`}function He(e){const t=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit"}).formatToParts(new Date(e)),s=t.find(r=>r.type==="day")?.value||"",a=t.find(r=>r.type==="month")?.value||"";return`${s}.${a}`}function An(e){const t=new Intl.DateTimeFormat("tr-TR",{day:"2-digit",month:"2-digit",year:"2-digit",timeZone:"Europe/Istanbul"}).formatToParts(new Date(e)),s=t.find(n=>n.type==="day")?.value||"",a=t.find(n=>n.type==="month")?.value||"",r=t.find(n=>n.type==="year")?.value||"";return`${s}.${a}.${r}`}function Mn(e){return new Intl.DateTimeFormat("tr-TR",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Istanbul"}).format(new Date(e))}function ka(e){const[t,s,a]=String(e).split("-").map(Number);return!t||!s||!a?e:new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date(Date.UTC(t,s-1,a,9,0,0)))}function Me(e){const t=new Date(e),s=(t.getDay()+6)%7,a=new Date(t);a.setDate(t.getDate()-s);const r=new Date(a);r.setDate(a.getDate()+6);const n=P(a.toISOString()),o=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"short"}).format(a),i=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"short",year:"numeric"}).format(r),l=Math.min(5,Math.max(1,Math.ceil(a.getDate()/7)));return{key:`week-${n}`,label:`${o} – ${i} (${l}. Hafta)`}}function Be(e){const t=new Date(e),s=t.getFullYear(),a=t.getMonth()+1,r=`${s}-${String(a).padStart(2,"0")}`,n=new Intl.DateTimeFormat("tr-TR",{month:"long",year:"numeric"}).format(t);return{key:`month-${r}`,label:n}}function Ce(e){if(!e)return"Ders";let t=e.replace(/^[\s\-–—_]+/,"").trim();return t=t.replace(/([A-ZÇĞİÖŞÜa-zçğıöşü]+)\s*(\d+)/gi,"$1 $2"),t=t.replace(/\s+/g," ").trim(),t||"Ders"}function va(e){return String(e||"yoklama").trim().replace(/[\\/:*?"<>|]+/g,"-").replace(/\s+/g,"-")}function $r(e){return e?e.trim().split(/\s+/).map(t=>t?t.charAt(0).toLocaleUpperCase("tr-TR")+t.slice(1).toLocaleLowerCase("tr-TR"):"").join(" "):""}function Sr(e,t,s){const a=(e||"").normalize("NFC").replace(/[\u00a0\u180e\u2000-\u200b\u202f\u205f\u3000\ufeff]/g," ").replace(/\s+/g," ").trim().toLocaleUpperCase("tr-TR"),r=(t||"").normalize("NFC").replace(/[\u00a0\u180e\u2000-\u200b\u202f\u205f\u3000\ufeff]/g," ").replace(/\s+/g," ").trim().toLocaleUpperCase("tr-TR");let n=`${a} ${r}`.trim().replace(/\s+/g," ");return n=n.replace(/\bMAHMUD\b/gi,"MAHMUT").replace(/\bMEHMED\b/gi,"MEHMET"),n}function Bn(e,t,s){const a=new Map;e.filter(n=>!n.archivedAt||s).forEach(n=>{const o=!!n.archivedAt;let i="";t==="week"?i=Me(n.takenAt).key:t==="month"?i=Be(n.takenAt).key:i=P(n.takenAt);const l=`${n.listId||Ce(n.listName)}|${i}|${o?"a":"n"}`;a.has(l)||a.set(l,{rawKey:l,archived:o,items:[]}),a.get(l).items.push(n)});const r=[...a.values()];return r.forEach(n=>n.items.sort((o,i)=>new Date(o.takenAt).getTime()-new Date(i.takenAt).getTime())),r.sort((n,o)=>{const i=n.items[n.items.length-1],l=o.items[o.items.length-1];return!i||!l?0:new Date(l.takenAt).getTime()-new Date(i.takenAt).getTime()}),r}function it(e,t,s){const a=e[t];if(!a||!a.items.length)return null;const r=Math.min(s[a.rawKey]||0,a.items.length-1);s[a.rawKey]=Math.max(0,r);const n=a.items[r];return n?{group:a,index:r,item:n}:null}function xn(e){return e==="day"?"week":e==="week"?"month":"day"}const Dn="modulepreload",Gn=function(e){return"/"+e},Ct={},R=function(t,s,a){let r=Promise.resolve();if(s&&s.length>0){let o=function(d){return Promise.all(d.map(c=>Promise.resolve(c).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};document.getElementsByTagName("link");const i=document.querySelector("meta[property=csp-nonce]"),l=i?.nonce||i?.getAttribute("nonce");r=o(s.map(d=>{if(d=Gn(d),d in Ct)return;Ct[d]=!0;const c=d.endsWith(".css"),u=c?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${d}"]${u}`))return;const p=document.createElement("link");if(p.rel=c?"stylesheet":Dn,c||(p.as="script"),p.crossOrigin="",p.href=d,l&&p.setAttribute("nonce",l),document.head.appendChild(p),c)return new Promise((m,y)=>{p.addEventListener("load",m),p.addEventListener("error",()=>y(new Error(`Unable to preload CSS for ${d}`)))})}))}function n(o){const i=new Event("vite:preloadError",{cancelable:!0});if(i.payload=o,window.dispatchEvent(i),!i.defaultPrevented)throw o}return r.then(o=>{for(const i of o||[])i.status==="rejected"&&n(i.reason);return t().catch(n)})};let he=!1;const V=new Set;function lt(){return he}function Pn(){return he=!he,he||V.clear(),he}function Se(e){return e.length?e.every(t=>V.has(t.id)):!1}function Ln(e){return Se(e)?(e.forEach(s=>V.delete(s.id)),!1):(e.forEach(s=>V.add(s.id)),!0)}function _n(e){return Se(e)?(e.forEach(s=>V.delete(s.id)),!1):(e.forEach(s=>V.add(s.id)),!0)}function Hn(e){return e.filter(t=>V.has(t.id))}function wa(){return V.size}async function On(e,t){const s=t.getState(),a=Hn(s.history.records);if(!a.length){w("Lütfen en az bir yoklama seçin.");return}const r=`Toplu Yoklama (${a.length} Ders)`;if(e==="pdf"){const{downloadMasterRangePdf:n}=await R(async()=>{const{downloadMasterRangePdf:o}=await import("./pdf-master-BoyLQ0-x.js");return{downloadMasterRangePdf:o}},[]);await n(a,r,t)}else if(e==="blank-pdf"){const{downloadMasterBlankPdf:n}=await R(async()=>{const{downloadMasterBlankPdf:o}=await import("./pdf-backup-DNrlkywu.js");return{downloadMasterBlankPdf:o}},[]);await n(a,r,t)}else if(e==="csv"){const{downloadAttendanceCsv:n}=await R(async()=>{const{downloadAttendanceCsv:o}=await Promise.resolve().then(()=>Tt);return{downloadAttendanceCsv:o}},void 0);await n(a,r,t)}else if(e==="word"){const{downloadAttendanceWord:n}=await R(async()=>{const{downloadAttendanceWord:o}=await Promise.resolve().then(()=>Tt);return{downloadAttendanceWord:o}},void 0);await n(a,r,t)}}function Kn(e,t){return`<strong>${f(e.listName)}${t.archived?'<span class="archive-tag">ARŞİV</span>':""}</strong>
    <div class="history-card-meta">
      <span class="history-card-date">${An(e.takenAt)}</span>
      <div class="history-card-times">
        ${t.items.map(s=>`<span class="history-time-badge">${Mn(s.takenAt)}</span>`).join("")}
      </div>
      <span class="history-card-teacher">${f(e.takenByName)}</span>
    </div>`}function Yn(e,t,s,a){const r=a?`<label class="history-check-wrap" title="${f(t)} grubunu seç / kaldır" style="margin:0;cursor:pointer">
        <input type="checkbox" class="history-checkbox bucket-checkbox" data-action="toggle-bucket-select" data-bucket-key="${f(e)}" ${s?"checked":""} />
      </label>`:"";return`<div class="history-day" id="dayHeader-${f(e)}">
    <div class="history-day-line">
      ${r}
      <span class="history-day-label">${f(t)}</span>
    </div>
  </div>`}function zn(e,t,s){const a=s.getState(),r=lt();let n="";const o=new Map;return r&&e.forEach(i=>{const l=i.items[0];if(!l)return;let d="";a.history.groupingMode==="day"?d=P(l.takenAt):a.history.groupingMode==="week"?d=Me(l.takenAt).key:d=Be(l.takenAt).key,o.has(d)||o.set(d,[]),o.get(d).push(...i.items)}),e.map((i,l)=>{const d=`g${l}`;t[d]=i;const u=it(t,d,a.history.groupIndex)?.item||i.items[0];if(!u)return"";let p="",m="";if(a.history.groupingMode==="day"){const S=P(u.takenAt);p=S,m=ka(S)}else if(a.history.groupingMode==="week"){const S=Me(u.takenAt);p=S.key,m=S.label}else{const S=Be(u.takenAt);p=S.key,m=S.label}const y=o.get(p)||[],k=r&&Se(y),b=r&&Se(i.items),g=p!==n?Yn(p,m,k,r):"";n=p;const $=r?`<label class="history-check-wrap" title="Bu dersi seç" style="margin:0;cursor:pointer" data-action="prevent-summary">
            <input type="checkbox" class="history-checkbox card-checkbox" data-action="toggle-card-select" data-group-key="${d}" ${b?"checked":""} />
          </label>`:"";return`${g}<details id="historyCard-${d}" class="history-item ${b?"selected":""}" data-action="toggle-history-group" data-group-key="${d}">
        <summary>
          <div class="history-summary">
            ${$}
            <div id="historyInfo-${d}" style="flex:1;min-width:0">${Kn(u,i)}</div>
            <div class="history-summary-actions">
              <span class="history-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
              </span>
            </div>
          </div>
        </summary>
        <div id="historyBody-${d}" class="history-body"><div class="muted tiny">Yükleniyor…</div></div>
      </details>`}).join("")}function Fn(){const e=wa();return`
    <div id="historyFabWrap" class="history-fab-container ${e===0?"hidden":""}">
      <div id="historyFabMenu" class="history-fab-menu hidden">
        <button type="button" class="btn small" data-action="batch-export-format" data-format="pdf">PDF İndir</button>
        <button type="button" class="btn small secondary" data-action="batch-export-format" data-format="blank-pdf">Yedek (Boş) PDF</button>
        <button type="button" class="btn small secondary" data-action="batch-export-format" data-format="csv">Excel (CSV)</button>
        <button type="button" class="btn small secondary" data-action="batch-export-format" data-format="word">Word (.doc)</button>
      </div>
      <button type="button" id="historyFabBtn" class="history-fab-btn" data-action="toggle-fab-menu"
        title="Seçilen ${e} yoklamayı indir" aria-label="Seçilen ${e} yoklamayı indir">
        <svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>
        <span class="history-fab-badge">${e}</span>
      </button>
    </div>
  `}function It(){if(typeof document>"u")return;const e=wa(),t=document.getElementById("historyFabWrap");if(t)if(e===0)t.classList.add("hidden"),document.getElementById("historyFabMenu")?.classList.add("hidden");else{t.classList.remove("hidden");const s=t.querySelector(".history-fab-badge");s&&(s.textContent=String(e));const a=document.getElementById("historyFabBtn");a&&(a.setAttribute("title",`Seçilen ${e} yoklamayı indir`),a.setAttribute("aria-label",`Seçilen ${e} yoklamayı indir`))}}function $a(e,t){const s=URL.createObjectURL(e),a=document.createElement("a");a.href=s,a.download=t,document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(s),2e3)}async function Sa(e,t){const a={...t.getState().history.sessionDetailsCache},r=[];for(const n of e){let o=a[n.id];!o&&n.entries&&(o={attendance:n,entries:n.entries},a[n.id]=o),o&&r.push(o)}return t.setState({history:{sessionDetailsCache:a}}),r}async function ce(e,t,s){try{const a=await Sa(e,s);if(!a.length){w("İndirilecek yoklama verisi bulunamadı.");return}const r=new Map;a.forEach(c=>{c.entries.forEach(u=>{const p=u.studentId||`${u.firstName}|${u.lastName}`;r.has(p)||r.set(p,`${u.firstName} ${u.lastName}`.trim())})});const n=[...r.entries()].sort((c,u)=>c[1].localeCompare(u[1],"tr")),o=["Öğrenci Adı Soyadı",...a.map((c,u)=>`${Ce(c.attendance.listName)} (${He(c.attendance.takenAt)}${a.length>1?` - ${u+1}`:""})`)],i=n.map(([c,u])=>{const p=a.map(m=>{const y=m.entries.find(k=>(k.studentId||`${k.firstName}|${k.lastName}`)===c);return y?y.status==="present"?"+":y.status==="excused"?"i":"-":""});return[u,...p].map(m=>`"${(m||"").replace(/"/g,'""')}"`).join(";")}),l="\uFEFF"+[o.map(c=>`"${c.replace(/"/g,'""')}"`).join(";"),...i].join(`\r
`),d=new Blob([l],{type:"text/csv;charset=utf-8;"});$a(d,`yoklama-${va(t)}.csv`),w("CSV (Excel) dosyası indirildi.")}catch(a){w(a.message||"CSV oluşturulamadı.")}}async function ue(e,t,s){try{const a=await Sa(e,s);if(!a.length){w("İndirilecek yoklama verisi bulunamadı.");return}const r=new Map;a.forEach(c=>{c.entries.forEach(u=>{const p=u.studentId||`${u.firstName}|${u.lastName}`;r.has(p)||r.set(p,`${u.firstName} ${u.lastName}`.trim())})});const n=[...r.entries()].sort((c,u)=>c[1].localeCompare(u[1],"tr")),o=a.map(c=>`<th style="border:1px solid #999;padding:6px;background:#f0f0f0;font-size:11px;text-align:center">${Ce(c.attendance.listName)}<br><span style="font-weight:normal;font-size:10px">${He(c.attendance.takenAt)}</span></th>`).join(""),i=n.map((c,u)=>{const p=a.map(m=>{const y=m.entries.find(g=>(g.studentId||`${g.firstName}|${g.lastName}`)===c[0]);if(!y)return'<td style="border:1px solid #ccc;text-align:center;color:#888">-</td>';const k=y.status==="present"?"+":y.status==="excused"?"i":"-";return`<td style="border:1px solid #ccc;text-align:center;font-weight:bold;color:${y.status==="present"?"#15803d":y.status==="excused"?"#b45309":"#b91c1c"}">${k}</td>`}).join("");return`<tr>
          <td style="border:1px solid #ccc;padding:5px 8px;font-size:11px">${u+1}. ${c[1]}</td>
          ${p}
        </tr>`}).join(""),l=`<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${t}</title>
        <style>
          body { font-family: Calibri, Arial, sans-serif; }
          table { border-collapse: collapse; width: 100%; margin-top: 12px; }
          h2 { margin: 0; font-size: 16px; }
          p { margin: 4px 0 12px; color: #555; font-size: 11px; }
        </style>
      </head>
      <body>
        <h2>${t}</h2>
        <p>Tarih: ${new Date().toLocaleDateString("tr-TR")} · İşaretler: + Var, - Yok, i İzinli</p>
        <table>
          <thead>
            <tr>
              <th style="border:1px solid #999;padding:6px;background:#f0f0f0;font-size:11px;text-align:left">Öğrenci Adı Soyadı</th>
              ${o}
            </tr>
          </thead>
          <tbody>
            ${i}
          </tbody>
        </table>
      </body>
    </html>`,d=new Blob(["\uFEFF"+l],{type:"application/msword"});$a(d,`yoklama-${va(t)}.doc`),w("Word (.doc) dosyası indirildi.")}catch(a){w(a.message||"Word dosyası oluşturulamadı.")}}const Tt=Object.freeze(Object.defineProperty({__proto__:null,downloadAttendanceCsv:ce,downloadAttendanceWord:ue},Symbol.toStringTag,{value:"Module"}));let B={datePreset:"all",customStart:"",customEnd:"",selectedGroupId:"all"};function Na(e,t=B,s=new Date){const a=P(s.toISOString()),r=new Date(s),n=(s.getDay()+6)%7;r.setDate(s.getDate()-n),r.setHours(0,0,0,0);const o=P(r.toISOString()),i=a.slice(0,7);return e.filter(l=>{if(t.selectedGroupId!=="all"&&l.listId!==t.selectedGroupId)return!1;const d=P(l.takenAt);return t.datePreset==="today"?d===a:t.datePreset==="week"?d>=o&&d<=a:t.datePreset==="month"?d.startsWith(i):!(t.datePreset==="custom"&&(t.customStart&&d<t.customStart||t.customEnd&&d>t.customEnd))})}function Un(e,t){const a=e.getState().classes.lists||[];return`
    <div class="stack" style="gap:14px;margin-bottom:14px">
      <section class="card stack" style="padding:13px 15px;gap:12px">
        <div class="row between" style="gap:8px">
          <span class="tiny muted" style="font-weight:750">Ne zaman?</span>
          <div class="row" style="gap:6px">
            ${[{id:"today",label:"Bugün"},{id:"week",label:"Bu Hafta"},{id:"month",label:"Bu Ay"},{id:"all",label:"Tümü"}].map(n=>`
              <button
                type="button"
                class="btn ${B.datePreset===n.id?"":"secondary"} small"
                data-action="history-set-date-preset"
                data-preset="${n.id}"
              >
                ${n.label}
              </button>
            `).join("")}
          </div>
        </div>

        <div class="row between" style="gap:8px">
          <span class="tiny muted" style="font-weight:750">Hangi sınıf?</span>
          <div class="row" style="gap:6px">
            <button
              type="button"
              class="btn ${B.selectedGroupId==="all"?"":"secondary"} small"
              data-action="history-set-group-pill"
              data-group-id="all"
            >
              Tümü
            </button>
            ${a.map(n=>`
              <button
                type="button"
                class="btn ${B.selectedGroupId===n.id?"":"secondary"} small"
                data-action="history-set-group-pill"
                data-group-id="${f(n.id)}"
              >
                ${f(n.name)}
              </button>
            `).join("")}
          </div>
        </div>
      </section>

      <div class="grid" style="gap:10px">
        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="class-pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Sınıf Raporu (PDF)</strong>
            <span class="muted tiny">Tek sınıfın devamsızlık özeti</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>

        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="day-pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Günlük Rapor (PDF)</strong>
            <span class="muted tiny">Günün tüm yoklamaları tek sayfada</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>

        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Genel Çizelge (PDF)</strong>
            <span class="muted tiny">Seçili dönemin tam yoklama tablosu (${t} ders)</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>

        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="blank-pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Boş Yedek Liste (PDF)</strong>
            <span class="muted tiny">Kağıt üzerinde elle yoklama almak için</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>
      </div>

      <section class="card row between" style="padding:11px 14px;gap:8px">
        <span class="tiny muted" style="font-weight:750">Diğer Formatlar</span>
        <div class="row" style="gap:6px">
          <button type="button" class="btn secondary small" data-action="history-quick-export" data-format="csv">
            Excel
          </button>
          <button type="button" class="btn secondary small" data-action="history-quick-export" data-format="word">
            Word
          </button>
          <button type="button" class="btn small" data-action="history-quick-export" data-format="whatsapp">
            WhatsApp
          </button>
        </div>
      </section>
    </div>
  `}async function jn(e,t){if(!e.length){w("Kopyalanacak yoklama kaydı bulunamadı.");return}const s=t.getState().history.sessionDetailsCache,a=[];for(const r of e.slice(0,15)){const n=s[r.id]?.entries||r.entries||[],o=n.filter(d=>d.status==="absent"),i=n.filter(d=>d.status==="excused"),l=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(new Date(r.takenAt));a.push(`${r.listName} · ${l}`),!o.length&&!i.length?a.push("+"):(o.forEach(d=>a.push(`- ${d.firstName} ${d.lastName}`.trim())),i.forEach(d=>a.push(`i ${d.firstName} ${d.lastName}`.trim()))),a.push("")}typeof navigator<"u"&&navigator.clipboard&&await navigator.clipboard.writeText(a.join(`
`).trim()),w(`${e.length} yoklama WhatsApp için kopyalandı.`)}async function Et(e,t,s,a){if(e==="history-set-date-preset"&&t.preset)return B.datePreset=t.preset,await a.refresh(),!0;if(e==="history-set-custom-date"&&t.bound){const r=s.value;return t.bound==="start"?B.customStart=r:B.customEnd=r,await a.refresh(),!0}if(e==="history-set-group-pill"&&t.groupId)return B.selectedGroupId=t.groupId,await a.refresh(),!0;if(e==="history-set-group-filter")return B.selectedGroupId=s.value||"all",await a.refresh(),!0;if(e==="history-quick-export"&&t.format){const r=a.getState(),n=r.history.records.filter(d=>!d.archivedAt||r.history.showArchived),o=Na(n),i=t.format;if(i==="blank-pdf"){if(B.selectedGroupId!=="all"){const c=r.classes.lists.find(u=>u.id===B.selectedGroupId);if(c){const{downloadClassBlankPdf:u}=await R(async()=>{const{downloadClassBlankPdf:p}=await import("./pdf-backup-DNrlkywu.js");return{downloadClassBlankPdf:p}},[]);return await u(c),!0}}if(!o.length&&r.classes.lists.length>0){const{downloadClassBlankPdf:c}=await R(async()=>{const{downloadClassBlankPdf:u}=await import("./pdf-backup-DNrlkywu.js");return{downloadClassBlankPdf:u}},[]);return await c(r.classes.lists[0]),!0}const{downloadMasterBlankPdf:d}=await R(async()=>{const{downloadMasterBlankPdf:c}=await import("./pdf-backup-DNrlkywu.js");return{downloadMasterBlankPdf:c}},[]);return await d(o,"Yedek-Yoklama",a),!0}if(!o.length)return w("Seçili filtrede indirilecek yoklama kaydı bulunamadı."),!0;if(i==="class-pdf"){const d=B.selectedGroupId!=="all"?B.selectedGroupId:o[0]?.listId||"",{downloadAllClassPdf:c}=await R(async()=>{const{downloadAllClassPdf:u}=await import("./pdf-class-OZIr6Rcf.js");return{downloadAllClassPdf:u}},[]);return await c(d,a),!0}if(i==="day-pdf"){const d=P(o[0].takenAt),{downloadDayPdf:c}=await R(async()=>{const{downloadDayPdf:u}=await import("./pdf-day-DoK8v4ay.js");return{downloadDayPdf:u}},__vite__mapDeps([0,1]));return await c(d,a),!0}const l=B.datePreset==="today"?"Bugün":"Genel-Cizelge";if(i==="pdf"){const{downloadMasterRangePdf:d}=await R(async()=>{const{downloadMasterRangePdf:c}=await import("./pdf-master-BoyLQ0-x.js");return{downloadMasterRangePdf:c}},[]);await d(o,l,a)}else i==="csv"?await ce(o,l,a):i==="word"?await ue(o,l,a):i==="whatsapp"&&await jn(o,a);return!0}return!1}const dt=e=>typeof document<"u"?document.getElementById(e):null,ee={};function Vn(e){const t=e.getState(),s=Na(t.history.records),a=Bn(s,t.history.groupingMode,t.history.showArchived);Object.keys(ee).forEach(c=>delete ee[c]),e._historyGroupCache=ee;const r=t.history.groupingMode==="day"?"☀️":t.history.groupingMode==="week"?"📅":"🌙",n=t.history.groupingMode==="day"?"Günlük Görünüm (Haftalık için tıklayın)":t.history.groupingMode==="week"?"Haftalık Görünüm (Aylık için tıklayın)":"Aylık Görünüm (Günlük için tıklayın)",o=zn(a,ee,e),i=lt(),l=(t.classes.notebooks||[]).find(c=>c.fileId===t.classes.activeNotebookId);return`
    <div class="history-section stack">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:8px;flex-wrap:wrap">
        <h2 class="section-title" style="margin:0;font-size:1.05rem;font-weight:800;letter-spacing:-0.01em;color:var(--text)">ÇIKTI AL &amp; GEÇMİŞ RAPORLAR</h2>
        <div style="display:flex;align-items:center;gap:8px">
          ${l?`<a
        href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(l.fileId)}/edit"
        target="_blank"
        rel="noopener noreferrer"
        class="btn secondary small"
        style="text-decoration:none"
      >
        Google Sheet’te Aç ↗
      </a>`:""}
          <button type="button" class="top-icon-btn ${i?"active":""}" data-action="toggle-selection-mode" title="${i?"İndirme Modunu Kapat":"Çıktı & İndirme Modunu Aç"}" style="width:34px;height:34px;color:${i?"var(--green)":"var(--muted)"}">
            <svg viewBox="0 0 24 24" style="width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>
          </button>
          ${i?`<button type="button" class="top-icon-btn" data-action="cycle-history-mode" title="${n}" style="font-size:1.15rem;width:34px;height:34px">
                  ${r}
                </button>`:""}
          <span data-action="toggle-archive" style="font-size:0.76rem;color:var(--muted);cursor:pointer;user-select:none">
            ${t.history.showArchived?"Arşivi gizle":"Arşivi göster"}
          </span>
        </div>
      </div>
      ${Un(e,s.length)}
      <div class="history">${o||'<div class="card" style="text-align:center;padding:32px 16px"><p class="muted" style="margin-bottom:4px">Seçili filtrede kaydedilmiş yoklama oturumu bulunmuyor.</p><p class="muted tiny">Yoklamalar sekmesinden bir gruba dokunup yoklama kaydedebilirsiniz.</p></div>'}</div>
      ${Fn()}
    </div>
  `}function qn(e){const t=Vn(e),s=dt("historyPage");s&&(s.innerHTML=t)}async function Wn(e,t){const s=ee[e];if(!s||!dt(`historyBody-${e}`))return;const n={...t.getState().history.sessionDetailsCache};let o=!1;for(const i of s.items)!n[i.id]&&i.entries&&(n[i.id]={attendance:i,entries:i.entries},o=!0);o&&t.setState({history:{sessionDetailsCache:n}}),Jn(e,t)}function Jn(e,t){const s=ee[e];if(!s)return;const a=dt(`historyBody-${e}`);if(!a)return;const r=t.getState(),n=new Map;s.items.forEach(l=>{const d=r.history.sessionDetailsCache[l.id];d&&d.entries.forEach(c=>{const u=c.studentId||`${c.firstName}|${c.lastName}`;n.has(u)||n.set(u,{id:c.studentId,key:u,firstName:c.firstName,lastName:c.lastName})})});const o=[...n.values()].sort((l,d)=>`${l.firstName} ${l.lastName}`.localeCompare(`${d.firstName} ${d.lastName}`,"tr")),i=lt();a.innerHTML=`
    <div class="history-scroll-wrap">
      <div id="historyScroll-${e}" class="history-table-container">
        <div class="history-grid">
          <div class="history-grid-header">
            <span class="muted tiny history-grid-name" style="font-weight:700">Öğrenci</span>
            <div class="history-grid-cols">
              ${s.items.map((l,d)=>`<div class="h-col-head">${d+1}</div>`).join("")}
            </div>
          </div>

          ${o.map(l=>`
            <div class="history-grid-row">
              <span class="history-grid-name">${f(`${l.firstName} ${l.lastName}`)}</span>
              <div class="history-grid-cols">
                ${s.items.map(d=>{const u=r.history.sessionDetailsCache[d.id]?.entries.find(y=>y.studentId&&y.studentId===l.id||y.firstName===l.firstName&&y.lastName===l.lastName);if(!u)return'<span class="h-cell empty">·</span>';const p=u.status;return`<span class="h-cell ${p}">${p==="present"?"+":p==="excused"?"i":"-"}</span>`}).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
      ${s.items.length>5?`<button type="button" class="history-scroll-right-btn" data-action="scroll-history-right" data-target="historyScroll-${e}" aria-label="Sağa kaydır" title="Sağa kaydır">
              <svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
            </button>`:""}
    </div>

    <div class="history-grid-footer">
      <div class="history-group-actions">
        ${i?`<button type="button" class="history-tool summary-icon" data-action="copy-history-all" data-group-key="${e}"
                aria-label="Tümünü kopyala" title="Tümünü kopyala">
                <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>`:""}
      </div>
      ${i&&s.items.length>1?`<div class="history-col-actions">
              <div class="history-grid-cols">
                ${s.items.map((l,d)=>`
                  <button type="button" class="icon-btn ghost h-download-btn summary-icon" data-action="copy-single-attendance" data-attendance-id="${f(l.id)}"
                    aria-label="${d+1}. dersi kopyala" title="${d+1}. dersi kopyala">
                    <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  </button>
                `).join("")}
              </div>
            </div>`:""}
    </div>`}async function Zn(e,t,s){const a=t.getState();try{let r=a.history.sessionDetailsCache[e];const n=a.history.records.find(b=>b.id===e);if(!r&&n?.entries&&(r={attendance:n,entries:n.entries},t.setState({history:{sessionDetailsCache:{...a.history.sessionDetailsCache,[e]:r}}})),!r)throw new Error("Yoklama kaydı bulunamadı.");const o=n?P(n.takenAt):"",i=a.history.records.filter(b=>b.listId===r.attendance.listId&&P(b.takenAt)===o&&!b.archivedAt).sort((b,g)=>new Date(b.takenAt).getTime()-new Date(g.takenAt).getTime()),l=i.findIndex(b=>b.id===e),d=i.length>1?` (${l+1}/${i.length})`:"",c=new Date(r.attendance.takenAt),u=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(c),p=[...r.entries].sort((b,g)=>`${b.firstName} ${b.lastName}`.localeCompare(`${g.firstName} ${g.lastName}`,"tr")),m=p.filter(b=>b.status==="absent"),y=p.filter(b=>b.status==="excused");let k=`${r.attendance.listName} · ${u}${d}
`;if(!m.length&&!y.length)k+=`
+`;else{const b=[];m.forEach(g=>b.push(`- ${g.firstName} ${g.lastName}`)),y.forEach(g=>b.push(`i ${g.firstName} ${g.lastName}`)),k+=`
`+b.join(`
`)}typeof navigator<"u"&&navigator.clipboard&&await navigator.clipboard.writeText(k),s&&(s.classList.add("copied"),setTimeout(()=>s.classList.remove("copied"),650)),w("Yoklama kopyalandı.")}catch(r){w(r.message||"Kopyalanamadı.")}}async function Qn(e,t,s){const a=t.getState(),r=t._historyGroupCache?.[e];if(!(!r||!r.items.length))try{const n={...a.history.sessionDetailsCache};for(const p of r.items)!n[p.id]&&p.entries&&(n[p.id]={attendance:p,entries:p.entries});t.setState({history:{sessionDetailsCache:n}});const o=r.items[0],i=o?n[o.id]:void 0;if(!i)return;const l=new Date(i.attendance.takenAt),d=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(l),c=r.items.length;let u=`${i.attendance.listName} · ${d}`;if(c===1){const p=r.items[0],m=p?n[p.id]:void 0;if(!m)return;const y=[...m.entries].sort((g,$)=>`${g.firstName} ${g.lastName}`.localeCompare(`${$.firstName} ${$.lastName}`,"tr")),k=y.filter(g=>g.status==="absent"),b=y.filter(g=>g.status==="excused");if(!k.length&&!b.length)u+=`

+`;else{const g=[];k.forEach($=>g.push(`- ${$.firstName} ${$.lastName}`)),b.forEach($=>g.push(`i ${$.firstName} ${$.lastName}`)),u+=`

`+g.join(`
`)}}else r.items.forEach((p,m)=>{const y=n[p.id];if(!y)return;const k=[...y.entries].sort(($,S)=>`${$.firstName} ${$.lastName}`.localeCompare(`${S.firstName} ${S.lastName}`,"tr")),b=k.filter($=>$.status==="absent"),g=k.filter($=>$.status==="excused");if(u+=`

${m+1}. Ders:`,!b.length&&!g.length)u+=`
+`;else{const $=[];b.forEach(S=>$.push(`- ${S.firstName} ${S.lastName}`)),g.forEach(S=>$.push(`i ${S.firstName} ${S.lastName}`)),u+=`
`+$.join(`
`)}});typeof navigator<"u"&&navigator.clipboard&&await navigator.clipboard.writeText(u),s&&(s.classList.add("copied"),setTimeout(()=>s.classList.remove("copied"),650)),w("Tüm yoklamalar kopyalandı.")}catch(n){w(n.message||"Kopyalanamadı.")}}let pe=null;async function Xn(){const e=typeof window<"u"?window:{};if(e.pdfMake&&typeof e.pdfMake.createPdf=="function")return e.pdfMake;if(pe&&typeof pe.createPdf=="function")return typeof window<"u"&&(window.pdfMake=pe),pe;try{const[t,s]=await Promise.all([R(()=>import("./pdfmake-BlyLMsDL.js").then(o=>o.p),__vite__mapDeps([2,3])),R(()=>import("./vfs_fonts-B_0d9rms.js").then(o=>o.v),__vite__mapDeps([4,3]))]),a=t.default||t,r=s.default||s,n=r?.pdfMake?.vfs||r?.vfs||r;return n&&(a.vfs=n),pe=a,typeof window<"u"&&(window.pdfMake=a),a}catch(t){throw console.error("[eYoklama] Error loading pdfMake module:",t),new Error("PDF modülü yüklenemedi.")}}let oe=null,te=null;const er=3500;function Te(e){oe&&(clearTimeout(oe),oe=null);const t=e||te;t&&typeof document<"u"&&document.getElementById(t)?.classList.add("hidden"),(!e||e===te)&&(te=null)}function tr(e,t=er){if(typeof document>"u")return;const s=document.getElementById(e);if(!s)return;te&&te!==e&&Te(te),s.classList.contains("hidden")?(s.classList.remove("hidden"),te=e,oe&&clearTimeout(oe),oe=setTimeout(()=>{Te(e)},t)):Te(e)}async function Rt(e,t,s,a){const r=it(s,e,a.getState().history.groupIndex);if(!r||!r.group.items.length||!r.group.items[0]){w("İndirilecek yoklama kaydı bulunamadı.");return}const n=r.group.items,o=n[0];if(!o){w("İndirilecek yoklama kaydı bulunamadı.");return}const i=Ce(o.listName),l=He(o.takenAt),d=`${i} - ${l}`;if(t==="pdf"){const{buildPdfClassSection:c}=await R(async()=>{const{buildPdfClassSection:p}=await import("./pdf-class-OZIr6Rcf.js");return{buildPdfClassSection:p}},[]),u=await c(n,a);u&&((await Xn()).createPdf({pageSize:"A4",pageMargins:[24,24,24,28],defaultStyle:{font:"Roboto",fontSize:8.5,color:"#202020"},content:u.content}).download(`${u.listName}-${u.day}.pdf`),w("PDF dosyası indirildi."))}else t==="csv"?await ce(n,d,a):t==="word"&&await ue(n,d,a)}async function ar(e,t,s){const r=s.getState().history.records.find(o=>o.id===e);if(!r){w("Yoklama bulunamadı.");return}const n=`${Ce(r.listName)} - ${He(r.takenAt)}`;if(t==="pdf"){const{downloadSingleAttendancePdf:o}=await R(async()=>{const{downloadSingleAttendancePdf:i}=await import("./pdf-class-OZIr6Rcf.js");return{downloadSingleAttendancePdf:i}},[]);await o(e,s)}else t==="csv"?await ce([r],n,s):t==="word"&&await ue([r],n,s)}async function sr(e,t,s,a){if(e==="download-history-pdf"&&t.groupKey)return await Rt(t.groupKey,"pdf",s,a),!0;if(e==="download-single-pdf"&&t.attendanceId){const{downloadSingleAttendancePdf:r}=await R(async()=>{const{downloadSingleAttendancePdf:n}=await import("./pdf-class-OZIr6Rcf.js");return{downloadSingleAttendancePdf:n}},[]);return await r(t.attendanceId,a),!0}if(e==="download-day-pdf"&&t.day){const{downloadDayPdf:r}=await R(async()=>{const{downloadDayPdf:n}=await import("./pdf-day-DoK8v4ay.js");return{downloadDayPdf:n}},__vite__mapDeps([0,1]));return await r(t.day,a),!0}if(e==="download-group-range-pdf"&&t.rangeKey){const r=a.getState().history.records.filter(o=>!o.archivedAt||a.getState().history.showArchived),{downloadMasterRangePdf:n}=await R(async()=>{const{downloadMasterRangePdf:o}=await import("./pdf-master-BoyLQ0-x.js");return{downloadMasterRangePdf:o}},[]);return await n(r,t.rangeKey,a),!0}if(e==="export-format"&&t.format){Te(t.target);const r=a.getState().history.records,n=t.format;if(t.day){const o=r.filter(l=>!l.archivedAt&&P(l.takenAt)===t.day),i=ka(t.day);if(n==="pdf"){const{downloadDayPdf:l}=await R(async()=>{const{downloadDayPdf:d}=await import("./pdf-day-DoK8v4ay.js");return{downloadDayPdf:d}},__vite__mapDeps([0,1]));await l(t.day,a)}else n==="csv"?await ce(o,i,a):n==="word"&&await ue(o,i,a)}else if(t.rangeKey){const o=r.filter(i=>!i.archivedAt||a.getState().history.showArchived);if(n==="pdf"){const{downloadMasterRangePdf:i}=await R(async()=>{const{downloadMasterRangePdf:l}=await import("./pdf-master-BoyLQ0-x.js");return{downloadMasterRangePdf:l}},[]);await i(o,t.rangeKey,a)}else n==="csv"?await ce(o,t.rangeKey,a):n==="word"&&await ue(o,t.rangeKey,a)}else t.groupKey?await Rt(t.groupKey,n,s,a):t.attendanceId&&await ar(t.attendanceId,n,a);return!0}if(e==="toggle-card-select"&&t.groupKey){const r=it(s,t.groupKey,a.getState().history.groupIndex);if(r&&r.group.items.length){Ln(r.group.items),It();const n=document.getElementById(`historyCard-${t.groupKey}`);if(n){const o=Se(r.group.items),i=n.querySelector(".card-checkbox");i&&(i.checked=o),n.classList.toggle("selected",o)}}return!0}if(e==="toggle-bucket-select"&&t.bucketKey){const r=a.getState(),n=r.history.records.filter(o=>o.archivedAt&&!r.history.showArchived?!1:r.history.groupingMode==="day"?P(o.takenAt)===t.bucketKey:r.history.groupingMode==="week"?Me(o.takenAt).key===t.bucketKey:Be(o.takenAt).key===t.bucketKey);return _n(n),It(),a.navigate("history"),!0}return e==="toggle-selection-mode"?(Pn(),a.navigate("history"),!0):e==="toggle-fab-menu"?(document.getElementById("historyFabMenu")?.classList.toggle("hidden"),!0):e==="batch-export-format"&&t.format?(document.getElementById("historyFabMenu")?.classList.add("hidden"),await On(t.format,a),!0):!1}function nr(e,t,s){const a=e.name.replace(/^eYoklama\s*[—-]\s*/i,""),r=f(e.fileId),n=t?`<div class="ios-settings-row">
        <span class="ios-settings-title">Durum</span>
        <span class="ios-active-badge">Aktif Defter ✓</span>
      </div>`:`<button type="button" class="ios-list-row" data-action="switch-active-notebook" data-file-id="${r}">
        <span class="ios-list-row-title" style="color:var(--accent)">Aktif Defter Yap</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>`,o=s?`
      <button type="button" class="ios-list-row" data-action="open-add-attendance-to-notebook" data-file-id="${r}">
        <span class="ios-list-row-title">+ Bu Deftere Yeni Yoklama Ekle</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>
      <button type="button" class="ios-list-row" data-action="settings-open-teachers">
        <span class="ios-list-row-title">Hocalar ve Erişim</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>
      <div class="ios-list-row-with-help">
        <button type="button" class="ios-list-row" data-action="open-roster-update" data-mode="diff" data-file-id="${r}">
          <span class="ios-list-row-title">Öğrenci Listesini Güncelle</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button
          type="button"
          class="help-q-btn"
          data-action="settings-open-help-guide"
          data-guide="source-sync"
          aria-label="Liste güncelleme nedir"
        >
          ?
        </button>
      </div>
      <button type="button" class="ios-list-row" data-action="settings-open-advanced">
        <span class="ios-list-row-title">Gelişmiş Ayarlar</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>
    `:"";return`
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-main">
          ← Ayarlar
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">${f(a)}</h2>
      </div>

      <div class="ios-settings-group">
        ${n}
        <a
          href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(e.fileId)}/edit"
          target="_blank"
          rel="noopener noreferrer"
          class="ios-list-row"
        >
          <span class="ios-list-row-title">Google Sheet’te Aç</span>
          <span class="ios-chevron" aria-hidden="true">↗</span>
        </a>
        ${o}
        <button type="button" class="ios-list-row danger" data-action="settings-open-delete">
          <span class="ios-list-row-title">
            ${s?"Bu Defteri Kaldır / Sil":"Listemden Kaldır (Defterden Ayrıl)"}
          </span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `}function rr(e,t){const s=(e.meta?.courseTags||[]).join(", ");return`
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-detail">
          ← Geri
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">Gelişmiş Ayarlar</h2>
      </div>

      <div class="ios-settings-group">
        <div class="ios-settings-row-stack">
          <div class="row between" style="gap:8px">
            <span class="ios-settings-title">Öğrenci Sıralaması</span>
            <button
              type="button"
              class="help-q-btn"
              style="margin-right:0"
              data-action="settings-open-help-guide"
              data-guide="sort-mode"
              aria-label="Sıralama nedir"
            >
              ?
            </button>
          </div>
          <div class="ios-segmented" role="group" aria-label="Öğrenci sıralaması">
            ${[{mode:"kaynak_sira",label:"Tablodaki sıra"},{mode:"alfabetik",label:"Alfabetik (A–Z)"},{mode:"ogrenci_no",label:"Öğrenci No"}].map(r=>`
              <button
                type="button"
                class="ios-segmented-btn ${t===r.mode?"active":""}"
                data-action="settings-set-sort-draft"
                data-sort="${r.mode}"
                aria-pressed="${t===r.mode}"
              >
                ${r.label}
              </button>
            `).join("")}
          </div>
        </div>

        ${e.meta?.sourceMapping?`<div class="ios-settings-row">
                <div class="ios-settings-copy">
                  <span class="ios-settings-title">Altına eklenen yeni satırlar</span>
                  <span class="ios-settings-sub">
                    ${e.meta.sourceMapping.includeBottomRows?"Açık — yeni eklenen alt satırlar dahil edilir":"Kapalı — yalnızca seçilen satır aralığı"}
                  </span>
                </div>
                <button
                  type="button"
                  class="help-q-btn"
                  style="margin-right:0"
                  data-action="settings-open-help-guide"
                  data-guide="bottom-rows"
                  aria-label="Altına yeni kişi ekleme nedir"
                >
                  ?
                </button>
              </div>`:""}

        <div class="ios-settings-row-stack">
          <label for="settingsCourseTagsInput" class="ios-settings-title">Ders Etiketleri (Virgülle ayır)</label>
          <input
            type="text"
            id="settingsCourseTagsInput"
            autocomplete="off"
            value="${f(s)}"
            placeholder="Matematik, Fizik, Türkçe…"
          />
          <button type="button" class="btn small" data-action="settings-save-meta-prefs">
            Tercihleri Kaydet
          </button>
        </div>
      </div>

      <div class="ios-settings-group">
        <button
          type="button"
          class="ios-list-row"
          data-action="open-roster-update"
          data-mode="one-time-add"
        >
          <span class="ios-list-row-title">+ Tek Öğrenci Ekle</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>

        <button
          type="button"
          class="ios-list-row"
          data-action="open-roster-update"
          data-mode="edit-columns"
        >
          <span class="ios-list-row-title">Sütun Değiştir</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `}function or(e,t,s){const a=e.name.replace(/^eYoklama\s*[—-]\s*/i,"");return t?`
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-detail" ${s?"disabled":""}>
          ← Geri
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">Bu Defteri Kaldır / Sil</h2>
      </div>

      <div class="ios-preview-card">
        <strong>${f(a)}</strong>
        <span class="muted tiny">
          Defteri yalnızca uygulamadan gizleyebilir ya da Google Drive’daki dosyasını çöp kutusuna taşıyabilirsin.
        </span>
      </div>

      <div class="stack" style="gap:8px">
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="settings-leave-notebook"
          ${s?"disabled":""}
        >
          Sadece bu uygulamadan kaldır
        </button>
        <button
          type="button"
          class="btn danger wizard-primary-cta ${s?"loading":""}"
          data-action="settings-trash-notebook"
          ${s?"disabled":""}
        >
          ${s?"Siliniyor…":"Google Drive’da da çöp kutusuna taşı"}
        </button>
        <button type="button" class="btn secondary" data-action="settings-back-detail" ${s?"disabled":""}>
          Vazgeç
        </button>
      </div>
    </div>
  `:`
      <div class="stack" style="gap:16px">
        <div class="row between">
          <button type="button" class="btn secondary small" data-action="settings-back-detail">
            ← Geri
          </button>
          <h2 style="margin:0;font-size:1.05rem;font-weight:800">Listemden Kaldır</h2>
        </div>

        <div class="ios-preview-card">
          <strong>${f(a)}</strong>
          <span class="muted tiny">
            Bu defter cihazındaki listeden kaldırılır; sahibinin Google Drive dosyasını etkilemez.
          </span>
        </div>

        <div class="stack" style="gap:8px">
          <button type="button" class="btn danger wizard-primary-cta" data-action="settings-leave-notebook">
            Listemden Kaldır (Defterden Ayrıl)
          </button>
          <button type="button" class="btn secondary" data-action="settings-back-detail">
            Vazgeç
          </button>
        </div>
      </div>
    `}function ct(){return{notebookId:"",step:"list",permissions:[],isLoading:!1,hasLoaded:!1,errorMsg:"",roleDraft:"writer"}}let C=ct();function ir(){C=ct()}async function lr(e,t){C={...ct(),notebookId:e};const s=t.getState().session.accessToken;if(!s||!e){await t.refresh();return}C.isLoading=!0,await t.refresh();try{C.permissions=await Qa(s,e),C.hasLoaded=!0}catch(a){C.errorMsg=a instanceof Error?a.message:"Hoca listesi alınamadı."}finally{C.isLoading=!1}await t.refresh()}function At(e){return e==="owner"?"Sahip":e==="writer"?"Yoklama Alabilir":"Sadece İzleyebilir"}function dr(e){if(C.step==="pick-role")return`
      <div class="stack" style="gap:16px">
        <div class="row between">
          <button type="button" class="btn secondary small" data-action="settings-teacher-back">
            ← Geri
          </button>
          <span class="tiny muted tabular-nums" style="font-weight:750">Adım 1 / 2</span>
        </div>

        <h2 class="wizard-hero-question" style="margin:0">Bu hoca ne yapabilsin?</h2>

        <div class="ios-option-list" style="gap:10px">
          <button
            type="button"
            class="ios-option-card"
            data-action="settings-teacher-pick-role"
            data-role="writer"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Yoklama Alabilir</span>
              <span class="ios-option-sub">Sınıfa girip yoklama alabilir ve rapor çıkarabilir.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>

          <button
            type="button"
            class="ios-option-card"
            data-action="settings-teacher-pick-role"
            data-role="reader"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Sadece İzleyebilir</span>
              <span class="ios-option-sub">Yoklama alamaz, sadece gelen/gelmeyenleri görür ve rapor alır.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;if(C.step==="enter-email")return`
      <div class="stack" style="gap:16px">
        <div class="row between">
          <button type="button" class="btn secondary small" data-action="settings-teacher-back">
            ← Geri
          </button>
          <span class="tiny muted tabular-nums" style="font-weight:750">Adım 2 / 2</span>
        </div>

        <div class="stack" style="gap:6px">
          <h2 class="wizard-hero-question" style="margin:0">Hocanın Google e-posta adresini yaz</h2>
          <div><span class="pill">${At(C.roleDraft)}</span></div>
        </div>

        <div class="field">
          <label for="settingsShareEmailInput" class="visually-hidden">Hocanın Google e-posta adresi</label>
          <input
            type="email"
            id="settingsShareEmailInput"
            class="wizard-hero-input"
            placeholder="hoca@okul.edu.tr…"
            autocomplete="email"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
          />
        </div>

        <button type="button" class="btn wizard-primary-cta" data-action="settings-add-permission">
          Hocayı Ekle
        </button>
      </div>
    `;const t=C.isLoading?'<p class="muted tiny" style="margin:0">Hocalar yükleniyor…</p>':C.permissions.length?`<div class="ios-settings-group">
          ${C.permissions.map(s=>`
            <div class="ios-settings-row">
              <div class="ios-settings-copy">
                <span class="ios-settings-title">${f(s.emailAddress||s.displayName||"Kullanıcı")}</span>
                <span class="ios-settings-sub">${At(s.role)}</span>
              </div>
              ${s.role!=="owner"?`<button
                      type="button"
                      class="btn danger small"
                      data-action="settings-remove-permission"
                      data-permission-id="${f(s.id)}"
                    >
                      Kaldır
                    </button>`:""}
            </div>
          `).join("")}
        </div>`:'<p class="muted tiny" style="margin:0">Bu defterde henüz başka hoca yok.</p>';return`
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-main">
          ← Ayarlar
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">Hocalar ve Erişim</h2>
      </div>

      ${C.errorMsg?`<div class="notice error" role="alert">${f(C.errorMsg)}</div>`:""}

      ${t}

      <button type="button" class="btn wizard-primary-cta" data-action="settings-teacher-start-add">
        + Yeni Hoca Ekle
      </button>
    </div>
  `}async function cr(e,t,s,a){const r=a.getState(),n=r.session.accessToken,o=r.classes.activeNotebookId||"";if(e==="settings-teacher-start-add")return C.step="pick-role",await a.refresh(),!0;if(e==="settings-teacher-pick-role"&&(t.role==="writer"||t.role==="reader"))return C.roleDraft=t.role,C.step="enter-email",await a.refresh(),!0;if(e==="settings-teacher-back")return C.step=C.step==="enter-email"?"pick-role":"list",await a.refresh(),!0;if(e==="settings-add-permission"){const l=document.getElementById("settingsShareEmailInput")?.value.trim()||"";if(!l||!l.includes("@"))return w("Geçerli bir e-posta adresi girin."),!0;try{const d=await Xe(n,o,l,C.roleDraft);C.permissions=[...C.permissions.filter(c=>c.id!==d.id),d],C.hasLoaded=!0,C.step="list",w(`${d.emailAddress} eklendi.`),await a.refresh()}catch(d){w(d instanceof Error?d.message:"Hoca eklenemedi.")}return!0}if(e==="settings-remove-permission"&&t.permissionId){try{await Xa(n,o,t.permissionId),C.permissions=C.permissions.filter(i=>i.id!==t.permissionId),w("Erişim kaldırıldı."),await a.refresh()}catch(i){w(i instanceof Error?i.message:"Erişim kaldırılamadı.")}return!0}return!1}let D="main",ie="",ke=null,ve=!1,Ne=null;function ur(){ir(),D="main",ie="",ke=null,ve=!1,Ne=null}const Ca=e=>typeof document<"u"?document.getElementById(e):null;function Mt(e,t,s){const a=t.filter(n=>n.fileId!==e.fileId),r=a[0]?.fileId||"";q(a),Ze(r),ur(),s.setState({classes:{notebooks:a,activeNotebookId:r,groups:[],lists:[]},history:{records:[],sessionDetailsCache:{},groupIndex:{}}})}function pr(e,t,s){const{displayName:a,email:r}=e.getState().session,n=`
    <div class="stack" style="gap:6px">
      <span class="ios-section-label">Hesabım</span>
      <div class="ios-settings-group">
        <div class="ios-settings-row">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">${f(a||"Kullanıcı")}</span>
            ${r?`<span class="ios-settings-sub">${f(r)}</span>`:""}
          </div>
          <button type="button" class="btn danger small" data-action="settings-logout">
            Çıkış Yap
          </button>
        </div>
      </div>
    </div>
  `,i=`
    <div class="stack" style="gap:6px">
      <span class="ios-section-label">Yoklama Defterlerim</span>
      <div class="ios-settings-group">
        ${s.map(l=>{const d=l.fileId===t,c=l.name.replace(/^eYoklama\s*[—-]\s*/i,""),u=l.ownedByMe?"Senin defterin":"Paylaşılan defter";return`
        <button
          type="button"
          class="ios-list-row"
          data-action="settings-open-notebook-detail"
          data-file-id="${f(l.fileId)}"
        >
          <div class="ios-list-row-copy">
            <span class="ios-list-row-title">${f(c)}</span>
            <span class="ios-list-row-sub">${u}</span>
          </div>
          <div class="row" style="gap:8px;align-items:center">
            ${d?'<span class="ios-active-badge">Aktif ✓</span>':""}
            <span class="ios-chevron" aria-hidden="true">›</span>
          </div>
        </button>
      `}).join("")||'<div class="ios-settings-row"><span class="muted tiny">Henüz bağlı defter yok.</span></div>'}
        <button type="button" class="ios-list-row" data-action="open-create-wizard">
          <span class="ios-list-row-title" style="color:var(--accent)">+ Yeni Defter Oluştur</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="connect-shared-notebook">
          <span class="ios-list-row-title">Bir Deftere Hoca Olarak Katıl</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;return`<div class="stack" style="gap:20px">${n}${i}</div>`}function mr(e){const t=Ca("settingsPage");if(!t)return;const s=e.getState(),a=s.classes.notebooks||[],r=s.classes.activeNotebookId||a[0]?.fileId||"",n=ie||r,o=a.find(l=>l.fileId===n)||a[0],i=!!o?.ownedByMe;if(D==="notebook-detail"&&o)t.innerHTML=nr(o,o.fileId===r,i);else if(D==="teachers"&&o&&i)t.innerHTML=dr(o.fileId);else if(D==="advanced"&&o&&i){const l=ke||o.meta?.sortMode||"kaynak_sira";t.innerHTML=rr(o,l)}else D==="delete-confirm"&&o?t.innerHTML=or(o,i,ve):(D="main",ie="",t.innerHTML=pr(e,r,a));Ne&&(t.innerHTML+=ln(Ne)),e.updateTopBar()}async function Bt(e,t,s,a){if(await cr(e,t,s,a))return!0;const r=a.getState(),n=r.session.accessToken,o=r.classes.notebooks||[],i=r.classes.activeNotebookId||o[0]?.fileId||"",l=ie||i,d=o.find(c=>c.fileId===l)||o.find(c=>c.fileId===i);if(e==="settings-open-help-guide"&&(t.guide==="source-sync"||t.guide==="bottom-rows"||t.guide==="sort-mode"))return Ne=t.guide,await a.refresh(),!0;if(e==="settings-close-help-guide")return Ne=null,await a.refresh(),!0;if(e==="settings-open-notebook-detail"&&t.fileId)return ie=t.fileId,D="notebook-detail",await a.refresh(),!0;if(e==="settings-back-detail")return D="notebook-detail",await a.refresh(),!0;if(e==="settings-back-main")return ie="",D="main",await a.refresh(),!0;if(e==="settings-open-teachers")return d?.ownedByMe&&(D="teachers",await lr(d.fileId,a)),!0;if(e==="settings-open-advanced")return d?.ownedByMe&&(ke=d.meta?.sortMode||"kaynak_sira",D="advanced",await a.refresh()),!0;if(e==="settings-open-delete")return d&&(D="delete-confirm",await a.refresh()),!0;if(e==="settings-set-sort-draft"&&t.sort)return ke=t.sort,await a.refresh(),!0;if(e==="settings-save-meta-prefs"){if(!d?.ownedByMe)return!0;const c=Ca("settingsCourseTagsInput"),u=ke||d.meta?.sortMode||"kaynak_sira",p=(c?.value||"").split(",").map(b=>b.trim()).filter(Boolean),m={notebookName:d.meta?.notebookName||d.name,version:d.meta?.version??4,createdAt:d.meta?.createdAt||new Date().toISOString(),sourceMapping:d.meta?.sourceMapping,sortMode:u,courseTags:p},y=r.classes.groups||[],k=new Set(y.map(b=>b.sheetId));try{await _e(n,d.fileId,k,y,m);const b=o.map(g=>g.fileId===d.fileId?{...g,meta:m}:g);q(b),a.setState({classes:{notebooks:b}}),w("Tercihler kaydedildi."),D="main",await a.refresh()}catch(b){w(b instanceof Error?b.message:"Tercihler kaydedilemedi.")}return!0}if(e==="settings-leave-notebook")return d&&(Mt(d,o,a),w(`"${d.name}" listeden kaldırıldı.`),await a.refresh()),!0;if(e==="settings-trash-notebook"){if(!d?.ownedByMe||ve)return!0;ve=!0,await a.refresh();try{await es(n,d.fileId);const c=d.name.replace(/^eYoklama\s*[—-]\s*/i,"");Mt(d,o,a),w(`"${c}" Google Drive çöp kutusuna taşındı.`)}catch(c){ve=!1,w(c instanceof Error?c.message:"Defter silinemedi.")}return await a.refresh(),!0}return!1}const G=e=>typeof document<"u"?document.getElementById(e):null;function fr(e,t){switch(e){case"classes":return"eYoklama";case"history":return"Çıktı Al";case"settings":return"Ayarlar";default:return"eYoklama"}}function Ia(e){if(typeof document>"u")return;const s=e.getState().session.currentTab,a=s==="classes"&&re().isOpen,r=s==="classes"&&!a,n=G("topBrandLogo")||document.querySelector("#topBrandBtn .login-mark");n&&n.classList.toggle("hidden",!r);const o=G("topBackBtn");o&&o.classList.toggle("hidden",r);const i=document.querySelector(".brand-title");i&&(i.textContent=a?"Ayarlar":fr(s));const l=G("topBrandBtn");l&&l.setAttribute("title",a?"Ayarlara Dön":r?"Ana Sayfa":"Ana Sayfaya Dön");const d=!a&&(s==="classes"||s==="history"),c=G("topNavActions")||document.querySelector(".top-nav-actions");c&&c.classList.toggle("hidden",!d),G("topClassesBtn")?.classList.toggle("active",s==="classes"),G("topHistoryBtn")?.classList.toggle("active",s==="history"),G("topSettingsBtn")?.classList.toggle("active",s==="settings")}function yr(e){if(typeof document>"u")return;const t=()=>{const s=re();if(s.isOpen){if(s.isBusy)return;ye(e.getState().session.accessToken),e.navigate("settings")}else e.navigate("classes")};G("topBrandBtn")?.addEventListener("click",t),G("topBackBtn")?.addEventListener("click",s=>{s.stopPropagation(),t()}),G("topClassesBtn")?.addEventListener("click",()=>e.navigate("classes")),G("topHistoryBtn")?.addEventListener("click",()=>e.navigate("history")),G("topSettingsBtn")?.addEventListener("click",()=>e.navigate("settings"))}function hr(e){const t=e.tagName.toUpperCase();if(t==="SELECT"||t==="TEXTAREA")return!0;if(t==="INPUT"){const s=(e.type||"text").toLowerCase();return s!=="checkbox"&&s!=="radio"&&s!=="button"&&s!=="submit"}return!1}function xe(e,t){Ia(t),e==="classes"?Rn(t):e==="history"?qn(t):e==="settings"&&mr(t)}let xt=!1;function gr(e){typeof document>"u"||xt||(xt=!0,yr(e),window.addEventListener("offline",()=>{w("Şu an çevrimdışısınız.")}),window.addEventListener("online",()=>{w("İnternet bağlantısı yeniden kuruldu."),da(e)}),document.addEventListener("click",async t=>{const s=t.target;if(!s)return;const a=s.closest("[data-action]");if(!a||!a.dataset.action||hr(a))return;const r=a.dataset.action,n=a.dataset;r==="google-login"?(await qa(e),e.getState().session.isAuthenticated&&await bs(e)):r==="pwa-install"?await ja():r==="settings-logout"?await Ya(e):await St(r,n,a,e)||await Os(r,n,a,e)||await Bt(r,n,a,e)||await Et(r,n,a,e)||(r==="switch-tab"?e.navigate(n.tab||"classes"):r==="cycle-history-mode"?(e.setState({history:{groupingMode:xn(e.getState().history.groupingMode)}}),xe(e.getState().session.currentTab,e)):r==="toggle-archive"?(e.setState({history:{showArchived:!e.getState().history.showArchived}}),xe(e.getState().session.currentTab,e)):r==="copy-history-all"&&n.groupKey?await Qn(n.groupKey,e,a):r==="copy-single-attendance"&&n.attendanceId?await Zn(n.attendanceId,e,a):r==="scroll-history-right"&&n.target?document.getElementById(n.target)?.scrollBy({left:160,behavior:"smooth"}):r==="toggle-export-menu"&&n.target?tr(n.target):await sr(r,n,ee,e))}),document.addEventListener("change",async t=>{const s=t.target;if(!s)return;const a=s.closest('select[data-action], input[type="date"][data-action]');if(!a||!a.dataset.action)return;const r=a.dataset.action,n=a.dataset;await St(r,n,a,e)||await Bt(r,n,a,e)||await Et(r,n,a,e)}),document.addEventListener("input",t=>{const s=t.target;if(s?.id==="takeStudentSearchInput")Ks(s,e);else if(s?.id==="classesGroupSearchInput")En(s,e);else if(s?.id==="wizNotebookName"){const a=document.getElementById("wizMiniSheetTopTitle");if(a){const r=s.value.trim();a.textContent=r||"Yoklamalar Tablosu"}}else if(s?.id==="wizCurrentGroupName"){const a=document.getElementById("wizMiniTabActiveName");if(a){const r=s.value.trim();a.textContent=r||a.dataset.fallback||"İlk Yoklaman"}}}),document.addEventListener("toggle",async t=>{const s=t.target;if(s?.dataset?.action==="toggle-history-group"){const a=s.dataset.groupKey;a&&s.open&&await Wn(a,e)}},!0))}const De={getState:pt,setState:_t,navigate:e=>Ha.navigate(e),refresh:async()=>{xe(pt().session.currentTab,De)},updateTopBar:()=>Ia(De)};function br(){typeof navigator<"u"&&"serviceWorker"in navigator&&window.location.protocol.startsWith("http")&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").then(t=>{t.update().catch(()=>{})}).catch(t=>{console.warn("[eYoklama] ServiceWorker registration skipped:",t)});let e=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{e||(e=!0,window.location.reload())})})}let Dt=!1;function Gt(){Dt||(Dt=!0,Ht(e=>xe(e,De)),Va(),gr(De),br(),console.info("[eYoklama] Thin Operator & Reporting Architecture initialized."))}typeof document<"u"&&(document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Gt):Gt());export{$r as a,wr as b,Ce as c,P as d,Xn as e,ka as f,Sr as n,He as p,va as s,w as t};
//# sourceMappingURL=main-D_gpBgYx.js.map
