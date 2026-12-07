const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/pdf-day-CPJzmYD-.js","assets/pdf-class-Dv7yTGFn.js","assets/pdfmake-BlyLMsDL.js","assets/_commonjsHelpers-Cpj98o6Y.js","assets/vfs_fonts-B_0d9rms.js"])))=>i.map(i=>d[i]);
(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))t(r);new MutationObserver(r=>{for(const n of r)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&t(o)}).observe(document,{childList:!0,subtree:!0});function s(r){const n={};return r.integrity&&(n.integrity=r.integrity),r.referrerPolicy&&(n.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?n.credentials="include":r.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function t(r){if(r.ep)return;r.ep=!0;const n=s(r);fetch(r.href,n)}})();const Y={ACTIVE_NOTEBOOK_ID:"eyoklama_v4_active_notebook_id",CONNECTED_NOTEBOOKS:"eyoklama_v4_connected_notebooks",STARRED_GROUPS:"eyoklama_v4_starred_groups",RECENT_SAVE_TIMESTAMPS:"eyoklama_v4_recent_save_ts",OFFLINE_QUEUE:"eyoklama_v4_offline_queue"};function Da(){if(typeof localStorage>"u")return[];try{const e=localStorage.getItem(Y.CONNECTED_NOTEBOOKS);return e?JSON.parse(e):[]}catch{return[]}}function W(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(Y.CONNECTED_NOTEBOOKS,JSON.stringify(e))}catch{}}function Ga(){if(typeof localStorage>"u")return"";try{return localStorage.getItem(Y.ACTIVE_NOTEBOOK_ID)||""}catch{return""}}function Xe(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(Y.ACTIVE_NOTEBOOK_ID,e)}catch{}}function La(){if(typeof localStorage>"u")return[];try{const e=localStorage.getItem(Y.STARRED_GROUPS);return e?JSON.parse(e):[]}catch{return[]}}function Pa(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(Y.STARRED_GROUPS,JSON.stringify(e))}catch{}}function _t(){if(typeof localStorage>"u")return{};try{const e=localStorage.getItem(Y.RECENT_SAVE_TIMESTAMPS);return e?JSON.parse(e):{}}catch{return{}}}function _a(e,a=Date.now()){if(!(typeof localStorage>"u"))try{const s=_t();s[e]=a,localStorage.setItem(Y.RECENT_SAVE_TIMESTAMPS,JSON.stringify(s))}catch{}}function _e(){if(typeof localStorage>"u")return[];try{const e=localStorage.getItem(Y.OFFLINE_QUEUE);return e?JSON.parse(e):[]}catch{return[]}}function Ht(e){if(!(typeof localStorage>"u"))try{localStorage.setItem(Y.OFFLINE_QUEUE,JSON.stringify(e))}catch{}}function mt(e){const a=_e().filter(s=>s.id!==e.id);a.push(e),Ht(a)}function Ha(e){const a=_e().filter(s=>s.id!==e);Ht(a)}function Oa(){return{session:{isAuthenticated:!1,displayName:"",email:"",accessToken:"",currentTab:"classes"},classes:{notebooks:Da(),activeNotebookId:Ga(),groups:[],starredIds:La(),lists:[],isLoading:!1},history:{records:[],groupingMode:"day",groupIndex:{},sessionDetailsCache:{},showArchived:!1}}}let _=Oa();const Ka=new Set;function ft(){return _}function Ot(e){const a=typeof e=="function"?e(_):e;_={..._,session:a.session?{..._.session,...a.session}:_.session,classes:a.classes?{..._.classes,...a.classes}:_.classes,history:a.history?{..._.history,...a.history}:_.history},Ka.forEach(s=>{try{s(_)}catch(t){console.error("[Store] Listener error:",t)}})}const Ya=e=>typeof document<"u"?document.getElementById(e):null;let Ze=null;function Kt(e){Ze=e}function Fa(e){Ot({session:{currentTab:e}}),!(typeof document>"u")&&(document.querySelectorAll(".page").forEach(a=>a.classList.add("hidden")),Ya(`${e}Page`)?.classList.remove("hidden"),typeof window<"u"&&window.scrollTo(0,0),Ze&&Ze(e))}const za={navigate:Fa,setRouteRenderer:Kt};let ze;function w(e,a){if(typeof document>"u")return;const s=document.getElementById("toast");s&&(s.textContent=e,s.classList.remove("hidden"),s.classList.remove("error"),ze&&clearTimeout(ze),ze=setTimeout(()=>{s.classList.add("hidden")},3e3))}const Ua=["openid","email","profile","https://www.googleapis.com/auth/drive.file"],Yt="eyoklama_last_google_account";function Ft(){if(typeof localStorage>"u")return null;try{const e=localStorage.getItem(Yt);if(!e)return null;const a=JSON.parse(e);return a.email?{displayName:a.displayName||"",email:a.email}:null}catch{return null}}function ja(e){if(!(typeof localStorage>"u"||!e.email))try{localStorage.setItem(Yt,JSON.stringify({displayName:e.displayName||"",email:e.email}))}catch{}}function zt(e){const a="363281505161-loudnab4c0dupf8gil977ul10m1co6hq.apps.googleusercontent.com";if(a.startsWith("your-"))return Promise.reject(new Error("Google giriş ayarı eksik."));const s=window.google?.accounts.oauth2;return s?new Promise((t,r)=>{try{const n=s.initTokenClient({client_id:a,scope:Ua.join(" "),...e?.loginHint?{hint:e.loginHint}:{},callback:o=>{const l=new Set((o.scope||"").split(" ")).has("https://www.googleapis.com/auth/drive.file");if(o.error||!o.access_token||!l){r(new Error("Giriş tamamlanamadı. İstenen izinleri onaylayıp tekrar deneyin."));return}t(o.access_token)},error_callback:o=>{if(o?.type==="popup_failed_to_open"){r(new Error("Giriş penceresi açılamadı. Tarayıcı açılır pencere (popup) engelini kapatıp tekrar deneyin."));return}if(o?.type==="popup_closed"){r(new Error("Google giriş penceresi kapatıldı. Devam etmek için tekrar deneyin."));return}r(new Error("Google giriş penceresi açılamadı veya kapatıldı."))}});e?.forceAccountSelect?n.requestAccessToken({prompt:"select_account"}):e?.loginHint?n.requestAccessToken({hint:e.loginHint}):n.requestAccessToken()}catch{r(new Error("Google girişi başlatılamadı. Tekrar deneyin."))}}):Promise.reject(new Error("Google giriş servisi yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin."))}async function Va(e){const a=await fetch("https://www.googleapis.com/oauth2/v3/userinfo",{headers:{Authorization:`Bearer ${e}`}});if(!a.ok)throw new Error("Google kullanıcı profili alınamadı. Hesap erişimini kontrol edin.");const s=await a.json(),t=s.sub||s.id;if(!t)throw new Error("Google kullanıcı kimliği alınamadı.");return{userId:t,displayName:s.name||"",email:s.email||"",accessToken:e}}const yt=e=>typeof document<"u"?document.getElementById(e):null;async function qa(e){typeof window<"u"&&!window.confirm("Çıkış yapılsın mı?")||(e.setState({session:{isAuthenticated:!1,userId:void 0,displayName:"",email:"",accessToken:"",currentTab:"classes"},classes:{lists:[],isLoading:!1,loadError:void 0},history:{records:[],sessionDetailsCache:{},groupIndex:{}}}),typeof document<"u"&&(yt("appView")?.classList.add("hidden"),yt("loginView")?.classList.remove("hidden")),w("Çıkış yapıldı."))}let ve=null,ht=!1;function Wa(){if(typeof window>"u")return!1;const e=window.navigator,a=typeof window.matchMedia=="function"?window.matchMedia("(display-mode: standalone)").matches:!1;return!!e.standalone||a}function Ja(){if(typeof navigator>"u")return!1;const e=navigator.userAgent||"",a=navigator.platform||"",s=navigator.maxTouchPoints||0;return/iPhone|iPad|iPod/i.test(e)||a==="MacIntel"&&s>1}function gt(){if(typeof document>"u")return;const e=document.getElementById("pwaInstallWrap");e&&(Wa()?e.classList.add("hidden"):e.classList.remove("hidden"))}function Za(){typeof window>"u"||(gt(),!ht&&(ht=!0,window.addEventListener("beforeinstallprompt",e=>{e.preventDefault(),ve=e,gt()}),window.addEventListener("appinstalled",()=>{ve=null;const e=document.getElementById("pwaInstallWrap"),a=document.getElementById("pwaIosGuide");e?.classList.add("hidden"),a?.classList.add("hidden")})))}async function Qa(){if(typeof document>"u")return;const e=document.getElementById("pwaIosGuide");if(ve&&!Ja()){const a=ve;ve=null;try{await a.prompt(),(await a.userChoice).outcome==="accepted"&&document.getElementById("pwaInstallWrap")?.classList.add("hidden");return}catch{}}e?.classList.toggle("hidden")}const D=e=>typeof document<"u"?document.getElementById(e):null;function Ut(){D("loginMsg")?.classList.add("hidden");const e=Ft(),a=D("rememberedAccountWrap"),s=D("googleLoginBtn"),t=D("loginHintText");if(e&&a&&s){const r=D("rememberedAvatar"),n=D("rememberedName"),o=D("rememberedEmail"),i=e.displayName||e.email;r&&(r.textContent=i.charAt(0).toUpperCase()),n&&(n.textContent=e.displayName||"Kayıtlı Hesap"),o&&(o.textContent=e.email),a.classList.remove("hidden"),s.classList.add("hidden"),t&&(t.textContent="Kayıtlı hesabınla tek tıkla devam et.")}else a?.classList.add("hidden"),s?.classList.remove("hidden"),t&&(t.textContent="Google hesabınızla devam edin.");Za()}async function Xa(e,a="default"){const s=D(a==="remembered"?"rememberedLoginBtn":a==="switch"?"switchAccountBtn":"googleLoginBtn"),t=D("loginMsg");if(!s?.disabled){s&&(s.disabled=!0),t?.classList.add("hidden");try{const r=a==="remembered"?Ft():null,n=await zt({loginHint:r?.email,forceAccountSelect:a==="switch"}),o=await Va(n);ja({displayName:o.displayName,email:o.email}),e.setState({session:{...o,isAuthenticated:!0}}),D("loginView")?.classList.add("hidden"),D("appView")?.classList.remove("hidden"),w("Giriş yapıldı."),e.navigate("classes")}catch(r){t&&(t.textContent=r instanceof Error?r.message:"Giriş yapılamadı. Tekrar deneyin.",t.classList.remove("hidden"))}finally{s&&(s.disabled=!1)}}}const Ue="application/vnd.google-apps.spreadsheet",jt="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";let Z=null;function es(){return typeof window>"u"?Promise.reject(new Error("Tarayıcı ortamı bulunamadı.")):window.google?.picker?Promise.resolve():Z||(Z=new Promise((e,a)=>{const s=()=>{if(window.google?.picker){e();return}if(!window.gapi?.load){Z=null,a(new Error("Google Picker servisi başlatılamadı."));return}window.gapi.load("picker",()=>{window.google?.picker?e():(Z=null,a(new Error("Google Picker modülü yüklenemedi.")))})};if(window.gapi?.load){s();return}const t=document.createElement("script");t.src="https://apis.google.com/js/api.js",t.async=!0,t.addEventListener("load",s),t.addEventListener("error",()=>{Z=null,a(new Error("Google Picker betiği yüklenemedi. İnternet bağlantınızı kontrol edin."))}),document.head.appendChild(t)}),Z)}async function et(e,a){const s="AIzaSyDXfJ4BPzmUqBDykwIxnkhZzWpqE0OLMB8",t="363281505161";if(s.startsWith("your-")||!t||t.startsWith("your-"))throw new Error("Google Picker ayarları (VITE_GOOGLE_API_KEY / VITE_GOOGLE_APP_ID) eksik.");await es();const r=window.google?.picker;if(!r)throw new Error("Google Picker hazır değil.");return new Promise((n,o)=>{try{const i=new r.DocsView(r.ViewId.SPREADSHEETS);r.DocsViewMode?.LIST&&typeof i.setMode=="function"&&i.setMode(r.DocsViewMode.LIST),a==="connect-notebook"?(i.setMimeTypes(Ue),i.setOwnedByMe(!1),i.setQuery("eYoklama")):i.setMimeTypes(`${Ue},${jt}`),new r.PickerBuilder().setOAuthToken(e).setDeveloperKey(s).setAppId(t).setLocale("tr").setTitle(a==="connect-notebook"?"Paylaşılan eYoklama Defterini Seçin":"Kaynak Google E-Tablosunu Seçin").addView(i).setCallback(d=>{if(d.action===r.Action.PICKED){const c=d.docs?.[0];if(!c?.id){n(null);return}const u=c.mimeType||Ue;n({id:c.id,name:c.name||"Adsız E-Tablo",mimeType:u})}else d.action===r.Action.CANCEL&&n(null)}).build().setVisible(!0)}catch{o(new Error("Google dosya seçici açılamadı."))}})}const j="https://www.googleapis.com/drive/v3/files";function V(e,a=!1){const s={Authorization:`Bearer ${e}`};return a&&(s["Content-Type"]="application/json"),s}function Vt(e){if(!e.id)throw new Error("Google Drive dosya kimliği eksik.");return{fileId:e.id,name:e.name||"eYoklama Defteri",ownedByMe:!!e.ownedByMe,canEdit:e.capabilities?.canEdit??!!e.ownedByMe}}async function ts(e){const a=new URL(j);a.searchParams.set("q","trashed = false and mimeType = 'application/vnd.google-apps.spreadsheet' and appProperties has { key='eyoklama' and value='true' }"),a.searchParams.set("fields","files(id,name,ownedByMe,capabilities(canEdit),appProperties)"),a.searchParams.set("orderBy","modifiedTime desc"),a.searchParams.set("pageSize","50");const s=await fetch(a.toString(),{headers:V(e)});if(!s.ok)throw new Error("Yoklama defterleri Google Drive üzerinden listelenemedi.");return((await s.json()).files||[]).filter(r=>!!r.id).map(Vt)}async function as(e,a){const s=new URL(`${j}/${encodeURIComponent(a)}`);s.searchParams.set("fields","id,name,ownedByMe,capabilities(canEdit),appProperties");const t=await fetch(s.toString(),{headers:V(e)});if(!t.ok)throw new Error("Seçilen yoklama defterinin bilgilerine erişilemedi.");const r=await t.json();return Vt(r)}async function qt(e,a){const s=`${j}/${encodeURIComponent(a)}`;if(!(await fetch(s,{method:"PATCH",headers:V(e,!0),body:JSON.stringify({appProperties:{eyoklama:"true"}})})).ok)throw new Error("Yoklama defteri Drive etiketi (appProperties) güncellenemedi.")}async function tt(e,a,s,t){const r=s.trim();if(!r||!r.includes("@"))throw new Error("Geçerli bir e-posta adresi girin.");const n=new URL(`${j}/${encodeURIComponent(a)}/permissions`);n.searchParams.set("fields","id,emailAddress,displayName,role"),n.searchParams.set("sendNotificationEmail","true");const o=await fetch(n.toString(),{method:"POST",headers:V(e,!0),body:JSON.stringify({type:"user",role:t,emailAddress:r})});if(!o.ok)throw new Error(`${r} adresine paylaşım yetkisi verilemedi.`);const i=await o.json();return{id:i.id||"",emailAddress:i.emailAddress||r,displayName:i.displayName,role:i.role||t}}async function ss(e,a){const s=new URL(`${j}/${encodeURIComponent(a)}/permissions`);s.searchParams.set("fields","permissions(id,emailAddress,displayName,role)");const t=await fetch(s.toString(),{headers:V(e)});if(!t.ok)throw new Error("Paylaşım listesi alınamadı.");return((await t.json()).permissions||[]).filter(n=>!!n.id).map(n=>({id:n.id,emailAddress:n.emailAddress||"",displayName:n.displayName,role:n.role||"reader"}))}async function ns(e,a,s){const t=`${j}/${encodeURIComponent(a)}/permissions/${encodeURIComponent(s)}`;if(!(await fetch(t,{method:"DELETE",headers:V(e)})).ok)throw new Error("Kullanıcının dosyaya erişimi kaldırılamadı.")}async function Wt(e,a,s="Kaynak.xlsx"){const t=new URL(`${j}/${encodeURIComponent(a)}/copy`);t.searchParams.set("fields","id");const r=await fetch(t.toString(),{method:"POST",headers:V(e,!0),body:JSON.stringify({name:`_eYoklama_Gecici_Okuma_${s}`,mimeType:"application/vnd.google-apps.spreadsheet"})});if(!r.ok)throw new Error("Excel (.xlsx) dosyası geçici Google E-Tablosuna dönüştürülemedi.");const n=await r.json();if(!n.id)throw new Error("Geçici dönüştürülen Google E-Tablosunun kimliği alınamadı.");return n.id}async function Jt(e,a){const s=`${j}/${encodeURIComponent(a)}`;await fetch(s,{method:"DELETE",headers:V(e)}).catch(()=>{})}async function rs(e,a){const s=`${j}/${encodeURIComponent(a)}`;if(!(await fetch(s,{method:"PATCH",headers:V(e,!0),body:JSON.stringify({trashed:!0})})).ok)throw new Error("Dosya Google Drive çöp kutusuna taşınamadı.")}async function Me(e,a,s,t){if(!(s==="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"||s?.toLowerCase().endsWith(".sheet")))return await t(a);const n=await Wt(e,a);try{return await t(n)}finally{await Jt(e,n)}}const M="https://sheets.googleapis.com/v4/spreadsheets",ue="Öğrenci Özeti",ne="_eYoklamaMeta",Zt="yoklamaId",oe=26;function z(e){return e.replace(/'/g,"''")}function O(e){let a=e,s="";for(;a>=0;)s=String.fromCharCode(a%26+65)+s,a=Math.floor(a/26)-1;return s}function je(e,a){return e.length?`=${e.map(({tabName:t,rowNumber:r})=>`COUNTIF('${z(t)}'!D${r}:${r}; "${a}")`).join(" + ")}`:"=0"}function Qt(e,a,s,t=1e3){const r={sheetId:e,startRowIndex:1,endRowIndex:t,startColumnIndex:a,endColumnIndex:s},n=(o,i,l,d)=>({addConditionalFormatRule:{rule:{ranges:[r],booleanRule:{condition:{type:"TEXT_EQ",values:[{userEnteredValue:o}]},format:{backgroundColor:i,textFormat:{bold:!0,foregroundColor:l}}}},index:d}});return[{setDataValidation:{range:r,rule:{condition:{type:"ONE_OF_LIST",values:[{userEnteredValue:"+"},{userEnteredValue:"-"},{userEnteredValue:"i"}]},strict:!0,showCustomUi:!0}}},n("+",{red:.85,green:.96,blue:.88},{red:.08,green:.45,blue:.18},0),n("-",{red:.99,green:.88,blue:.88},{red:.65,green:.11,blue:.11},1),n("i",{red:1,green:.94,blue:.82},{red:.62,green:.36,blue:.04},2)]}function Xt(e,a,s){const t=Math.max(s+200,1e3);return[{createDeveloperMetadata:{developerMetadata:{metadataKey:Zt,metadataValue:a,location:{sheetId:e},visibility:"DOCUMENT"}}},{updateDimensionProperties:{range:{sheetId:e,dimension:"COLUMNS",startIndex:0,endIndex:1},properties:{hiddenByUser:!0},fields:"hiddenByUser"}},{updateDimensionProperties:{range:{sheetId:e,dimension:"COLUMNS",startIndex:2,endIndex:3},properties:{hiddenByUser:!0},fields:"hiddenByUser"}},{addProtectedRange:{protectedRange:{range:{sheetId:e,startColumnIndex:0,endColumnIndex:3},description:"eYoklama Kimlik ve Durum Sütunları (Korumalı)",warningOnly:!1}}},{addConditionalFormatRule:{rule:{ranges:[{sheetId:e,startRowIndex:1,endRowIndex:t,startColumnIndex:0,endColumnIndex:oe}],booleanRule:{condition:{type:"CUSTOM_FORMULA",values:[{userEnteredValue:'=$C2="pasif"'}]},format:{textFormat:{foregroundColor:{red:.58,green:.62,blue:.68},italic:!0}}}},index:0}},...Qt(e,3,oe,t)]}function ea(e){const a=["ÖğrenciNo","İsim","Güncel Grup","Toplam Var (+)","Toplam Yok (-)","Toplam İzinli (i)"],s=new Map;for(const r of e)r.students.forEach((n,o)=>{const i=o+2,l=s.get(n.studentNo);l?(l.occurrences.push({tabName:r.name,rowNumber:i}),n.status==="aktif"&&(l.currentGroup=r.name,l.fullName=n.fullName)):s.set(n.studentNo,{studentNo:n.studentNo,fullName:n.fullName,currentGroup:r.name,occurrences:[{tabName:r.name,rowNumber:i}]})});const t=[a];for(const r of s.values())t.push([r.studentNo,r.fullName,r.currentGroup,je(r.occurrences,"+"),je(r.occurrences,"-"),je(r.occurrences,"i")]);return t}async function os(e,a){const s=a.notebookName.trim().startsWith("eYoklama —")?a.notebookName.trim():`eYoklama — ${a.notebookName.trim()}`,t=100,r=101,n=a.groups.map((k,b)=>({yoklamaId:k.yoklamaId||`yoklama_${b+1}_${Date.now()}`,sheetId:200+b,name:k.name.trim(),students:k.students.map(g=>({studentNo:g.studentNo.trim(),fullName:g.fullName.trim(),status:g.status||"aktif"})),sessionHeaders:[],totalColumns:oe})),o={notebookName:s,version:a.meta.version??4,sortMode:a.meta.sortMode,courseTags:a.meta.courseTags||[],sourceMapping:a.meta.sourceMapping,createdAt:a.meta.createdAt||new Date().toISOString()},i=n.reduce((k,b)=>k+b.students.length,0),l=await fetch(M,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({properties:{title:s,locale:"tr_TR"},sheets:[{properties:{sheetId:t,title:ue,gridProperties:{rowCount:Math.max(i+20,100),columnCount:6,frozenRowCount:1}}},...n.map(k=>({properties:{sheetId:k.sheetId,title:k.name,gridProperties:{rowCount:Math.max(k.students.length+50,200),columnCount:oe,frozenRowCount:1,frozenColumnCount:2}}})),{properties:{sheetId:r,title:ne,hidden:!0,gridProperties:{rowCount:20,columnCount:2}}}]})});if(!l.ok)throw new Error("Yeni eYoklama Google E-Tablosu oluşturulamadı.");const c=(await l.json()).spreadsheetId;if(!c)throw new Error("Oluşturulan eYoklama dosyasının kimliği alınamadı.");const u=[{addProtectedRange:{protectedRange:{range:{sheetId:t},description:"Öğrenci Özeti (Otomatik Formüllü Salt-Okunur Sekme)",warningOnly:!1}}},{addProtectedRange:{protectedRange:{range:{sheetId:r},description:"eYoklama Sistem Konfigürasyonu",warningOnly:!1}}}];for(const k of n)u.push(...Xt(k.sheetId,k.yoklamaId,k.students.length));if(!(await fetch(`${M}/${encodeURIComponent(c)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:u})})).ok)throw new Error("eYoklama sekme korumaları ve doğrulama kuralları uygulanamadı.");const m=[{range:`'${z(ue)}'!A1`,values:ea(n)},{range:`'${ne}'!A1`,values:[["key","value"],["meta_json",JSON.stringify(o)]]}];for(const k of n)m.push({range:`'${z(k.name)}'!A1`,values:[["ÖğrenciNo","İsimler","Durum"],...k.students.map(b=>[b.studentNo,b.fullName,b.status])]});if(!(await fetch(`${M}/${encodeURIComponent(c)}/values:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({valueInputOption:"USER_ENTERED",data:m})})).ok)throw new Error("eYoklama başlangıç öğrenci verileri ve özet formülleri yazılamadı.");return await qt(e,c),{notebook:{fileId:c,name:s,ownedByMe:!0,canEdit:!0,meta:o},groups:n,meta:o}}class at extends Error{status=401;constructor(a="Google oturumunuzun süresi doldu (401)."){super(a),this.name="UnauthorizedSheetError"}}function is(e){return e instanceof at||typeof e=="object"&&e!==null&&e.status===401}const Ve=50;async function ls(e,a,s,t,r,n=1e3){if(r<t)return 0;const o=t+Ve,i=[{appendDimension:{sheetId:s,dimension:"COLUMNS",length:Ve}},...Qt(s,t,o,n)],l=await fetch(`${M}/${encodeURIComponent(a)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:i})});if(l.status===401)throw new at;if(!l.ok)throw new Error("Yoklama sekmesi için yeni sütunlar (+50) genişletilemedi.");return Ve}async function st(e,a){const{spreadsheetId:s,group:t,headerTitle:r,teacherNote:n,marksByStudentNo:o}=a,i=3+(t.sessionHeaders?.length??0),l=t.totalColumns??26,d=await ls(e,s,t.sheetId,l,i,Math.max(t.students.length+200,1e3)),c=O(i),u=[[r.trim()],...t.students.map(k=>[k.status==="pasif"?"":o[k.studentNo]??a.missingMark??"-"])],p=`'${z(t.name)}'!${c}1:${c}${u.length}`,m=new URL(`${M}/${encodeURIComponent(s)}/values/${encodeURIComponent(p)}`);m.searchParams.set("valueInputOption","USER_ENTERED");const y=await fetch(m.toString(),{method:"PUT",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({range:p,majorDimension:"ROWS",values:u})});if(y.status===401)throw new at;if(!y.ok)throw new Error("Yoklama kaydı Google Sheets sütununa yazılamadı.");return n?.trim()&&await fetch(`${M}/${encodeURIComponent(s)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:[{updateCells:{range:{sheetId:t.sheetId,startRowIndex:0,endRowIndex:1,startColumnIndex:i,endColumnIndex:i+1},rows:[{values:[{note:`Yoklamayı Alan: ${n.trim()}`}]}],fields:"note"}}]})}),{columnIndex:i,columnLetter:c,expandedColumnsBy:d}}async function He(e,a){const s=new URL(`${M}/${encodeURIComponent(a)}`);s.searchParams.set("fields","sheets(properties(sheetId,title,hidden,gridProperties))");const t=await fetch(s.toString(),{headers:{Authorization:`Bearer ${e}`}});if(!t.ok)throw new Error("Kaynak Google E-Tablosunun sekmeleri okunamadı.");return((await t.json()).sheets||[]).filter(n=>!n.properties?.hidden&&!!n.properties?.title).map(n=>({sheetId:n.properties?.sheetId??0,title:n.properties?.title||"Sekme",rowCount:n.properties?.gridProperties?.rowCount??1e3,columnCount:n.properties?.gridProperties?.columnCount??26}))}async function Oe(e,a,s,t="A1:Z30"){const r=`'${z(s)}'!${t}`,n=`${M}/${encodeURIComponent(a)}/values/${encodeURIComponent(r)}`,o=await fetch(n,{headers:{Authorization:`Bearer ${e}`}});if(!o.ok)throw new Error(`"${s}" sekmesindeki hücre aralığı (${t}) okunamadı.`);return((await o.json()).values||[]).map(l=>l.map(d=>String(d??"")))}async function ds(e,a){const s=new URL(`${M}/${encodeURIComponent(a)}`);s.searchParams.set("fields","spreadsheetId,properties(title),sheets(properties(sheetId,title,hidden,gridProperties),developerMetadata)");const t=await fetch(s.toString(),{headers:{Authorization:`Bearer ${e}`}});if(!t.ok)throw new Error("eYoklama defteri Google Sheets üzerinden yüklenemedi.");const r=await t.json(),n=r.sheets||[],o=n.filter(m=>{const y=m.properties?.title;return y&&y!==ue&&y!==ne&&!m.properties?.hidden}),i=n.some(m=>m.properties?.title===ne),l=new URL(`${M}/${encodeURIComponent(a)}/values:batchGet`);i&&l.searchParams.append("ranges",`'${ne}'!A1:B10`);for(const m of o)l.searchParams.append("ranges",`'${z(m.properties?.title||"")}'!A1:ZZ1000`);let d=[];if(i||o.length>0){const m=await fetch(l.toString(),{headers:{Authorization:`Bearer ${e}`}});if(!m.ok)throw new Error("eYoklama sekme verileri okunamadı.");d=(await m.json()).valueRanges||[]}let c=null,u=0;if(i){const y=(d[u++]?.values||[]).find(k=>k[0]==="meta_json");if(y?.[1])try{c=JSON.parse(y[1])}catch{c=null}}const p=o.map((m,y)=>{const k=d[u++]?.values||[],b=(k[0]||[]).slice(3).map(I=>String(I??"").trim()),g=b.map(()=>({})),$=[];for(let I=1;I<k.length;I++){const E=k[I]||[],A=String(E[0]??"").trim(),F=String(E[1]??"").trim();if(!A&&!F)continue;const Fe=String(E[2]??"aktif").trim().toLowerCase()==="pasif"?"pasif":"aktif";$.push({studentNo:A,fullName:F,status:Fe});for(let ie=0;ie<b.length;ie++){const J=String(E[3+ie]??"").trim().toLowerCase();(J==="+"||J==="-"||J==="i")&&(g[ie][A]=J)}}const N=(m.developerMetadata||[]).find(I=>I.metadataKey===Zt),v=m.properties?.sheetId??y+200;return{yoklamaId:N?.metadataValue||`yoklama_${v}`,sheetId:v,name:m.properties?.title||`Grup ${y+1}`,students:$,sessionHeaders:b,sessionColumns:g,totalColumns:m.properties?.gridProperties?.columnCount??26}});return{spreadsheetId:a,title:r.properties?.title||"eYoklama Defteri",meta:c,groups:p}}const cs=.4,us=5;function ps(e,a,s=!1){if(!a.length)return{isSafe:!1,safetyError:"Kaynak listede hiçbir öğrenci satırı bulunamadı. Aralık veya sütun eşleştirmesini kontrol edin.",items:[]};const t=new Set,r=new Set;for(const d of a){const c=d.studentNo.trim();if(!c)return{isSafe:!1,safetyError:"Kaynak listede Öğrenci No alanı boş olan satırlar var. Güncelleme durduruldu.",items:[]};t.has(c)&&r.add(c),t.add(c)}if(r.size>0)return{isSafe:!1,safetyError:`Kaynak listede tekrarlanan Öğrenci No tespit edildi (${Array.from(r).slice(0,5).join(", ")}). Güncelleme durduruldu.`,items:[]};const n=new Map,o=new Map;for(const d of e)for(const c of d.students)c.status==="aktif"?n.set(c.studentNo,{groupName:d.name,student:c}):o.set(`${d.name}::${c.studentNo}`,c);const i=[];for(const d of a){const c=d.studentNo.trim(),u=d.fullName.trim()||`Öğrenci ${c}`,p=d.groupName.trim()||"Genel Grup",m=n.get(c);if(m){m.groupName!==p?i.push({id:`diff_transfer_${c}`,type:"transferred",studentNo:c,fullName:u,oldFullName:m.student.fullName,groupName:p,oldGroupName:m.groupName,selectedByDefault:!0}):m.student.fullName!==u&&i.push({id:`diff_rename_${c}`,type:"renamed",studentNo:c,fullName:u,oldFullName:m.student.fullName,groupName:p,selectedByDefault:!0});continue}const y=o.get(`${p}::${c}`);i.push({id:y?`diff_reactivate_${c}`:`diff_add_${c}`,type:y?"reactivated":"added",studentNo:c,fullName:u,oldFullName:y?.fullName,groupName:p,selectedByDefault:!0})}let l=0;for(const[d,c]of n.entries())t.has(d)||(l++,i.push({id:`diff_missing_${d}`,type:"missing_in_source",studentNo:d,fullName:c.student.fullName,groupName:c.groupName,selectedByDefault:!1}));return!s&&n.size>=us&&l/n.size>=cs?{isSafe:!1,safetyError:`Beklenmedik toplu öğrenci kaybı tespit edildi (${n.size} aktif öğrenciden ${l} tanesi kaynakta bulunamadı). Yanlış sekme veya aralık seçilmiş olabilir.`,items:i}:{isSafe:!0,items:i}}function ta(e,a){const s=e.map(n=>({...n,students:n.students.map(o=>({...o})),sessionHeaders:[...n.sessionHeaders||[]],sessionColumns:(n.sessionColumns||[]).map(o=>({...o}))})),t=n=>{let o=s.find(i=>i.name===n);if(!o){const i=Math.max(200,...s.map(l=>l.sheetId))+1;o={yoklamaId:`yoklama_${i}_${Date.now()}`,sheetId:i,name:n,students:[],sessionHeaders:[],sessionColumns:[],totalColumns:oe},s.push(o)}return o},r=(n,o,i)=>{const l=t(n),d=l.students.find(c=>c.studentNo===o);d?(d.status="aktif",d.fullName=i):l.students.push({studentNo:o,fullName:i,status:"aktif"})};for(const n of a)if(n.type==="added"||n.type==="reactivated")r(n.groupName,n.studentNo,n.fullName);else if(n.type==="renamed"){const o=s.find(i=>i.name===n.groupName)?.students.find(i=>i.studentNo===n.studentNo);o&&(o.fullName=n.fullName)}else if(n.type==="transferred"){if(n.oldGroupName){const o=s.find(i=>i.name===n.oldGroupName)?.students.find(i=>i.studentNo===n.studentNo);o&&(o.status="pasif")}r(n.groupName,n.studentNo,n.fullName)}else if(n.type==="missing_in_source"){const o=s.find(i=>i.name===n.groupName)?.students.find(i=>i.studentNo===n.studentNo);o&&(o.status="pasif")}return s}async function ms(e,a,s){const t=new URL(`${M}/${encodeURIComponent(a)}`);t.searchParams.set("fields","sheets(properties(sheetId,title,gridProperties(rowCount)))");const r=await fetch(t.toString(),{headers:{Authorization:`Bearer ${e}`}});if(r.ok){const i=((await r.json()).sheets||[]).find(c=>c.properties?.title===ue),l=i?.properties?.gridProperties?.rowCount??100,d=i?.properties?.sheetId;d!==void 0&&s>l&&await fetch(`${M}/${encodeURIComponent(a)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:[{appendDimension:{sheetId:d,dimension:"ROWS",length:s-l+50}}]})})}const n=`'${z(ue)}'!A1:F`;await fetch(`${M}/${encodeURIComponent(a)}/values/${encodeURIComponent(n)}:clear`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({})})}async function Ke(e,a,s,t,r){const n=t.filter(d=>!s.has(d.sheetId));if(n.length>0){const d=[];for(const u of n)d.push({addSheet:{properties:{sheetId:u.sheetId,title:u.name,gridProperties:{rowCount:Math.max(u.students.length+50,200),columnCount:oe,frozenRowCount:1,frozenColumnCount:2}}}}),d.push(...Xt(u.sheetId,u.yoklamaId,u.students.length));if(!(await fetch(`${M}/${encodeURIComponent(a)}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({requests:d})})).ok)throw new Error("Yeni yoklama grubu sekmesi Google Sheets üzerinde oluşturulamadı.")}const o=ea(t);await ms(e,a,o.length);const i=[{range:`'${z(ue)}'!A1:F${o.length}`,values:o},...t.map(d=>({range:`'${z(d.name)}'!A1:C${d.students.length+1}`,values:[["ÖğrenciNo","İsimler","Durum"],...d.students.map(c=>[c.studentNo,c.fullName,c.status])]}))];if(r&&i.push({range:`'${ne}'!A1:B2`,values:[["key","value"],["meta_json",JSON.stringify(r)]]}),!(await fetch(`${M}/${encodeURIComponent(a)}/values:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({valueInputOption:"USER_ENTERED",data:i})})).ok)throw new Error("Güncellenen öğrenci listesi ve Öğrenci Özeti Google Sheets’e yazılamadı.")}const we={presentTokens:["+","var","v","p","1","evet","✓","x"],absentTokens:["-","yok","y","a","0","hayır","hayir"],excusedTokens:["i","izinli","izin","r","raporlu","m","mazeretli"],emptyDefault:"skip"};function fs(e,a,s,t="skip"){const r=(n,o)=>{const i=n.split(",").map(l=>l.trim().toLocaleLowerCase("tr-TR")).filter(Boolean);return i.length?i:o};return{presentTokens:r(e,we.presentTokens),absentTokens:r(a,we.absentTokens),excusedTokens:r(s,we.excusedTokens),emptyDefault:t}}function ys(e,a=we){const s=e.trim().toLocaleLowerCase("tr-TR");return s?a.presentTokens.map(t=>t.toLocaleLowerCase("tr-TR")).includes(s)?"+":a.excusedTokens.map(t=>t.toLocaleLowerCase("tr-TR")).includes(s)?"i":a.absentTokens.map(t=>t.toLocaleLowerCase("tr-TR")).includes(s)?"-":null:a.emptyDefault&&a.emptyDefault!=="skip"?a.emptyDefault:null}function hs(e,a=1){const s=e.trim();if(!s){const o=new Date,i=String(o.getDate()).padStart(2,"0"),l=String(o.getMonth()+1).padStart(2,"0");return`${i}.${l}.${o.getFullYear()} · 09:00 · Eski Ders ${a}`}if(/^\d{1,2}\.\d{1,2}\.\d{4}\s*·/.test(s))return s;const t=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s+(.+))?$/.exec(s);if(t){const o=String(t[1]).padStart(2,"0"),i=String(t[2]).padStart(2,"0"),l=t[3],d=(t[4]||"").trim();return d?`${o}.${i}.${l} · 09:00 · ${d}`:`${o}.${i}.${l} · 09:00`}const r=/^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(.+))?$/.exec(s);if(r){const o=r[1],i=String(r[2]).padStart(2,"0"),l=String(r[3]).padStart(2,"0"),d=(r[4]||"").trim();return d?`${l}.${i}.${o} · 09:00 · ${d}`:`${l}.${i}.${o} · 09:00`}return`01.09.${new Date().getFullYear()} · 09:00 · ${s}`}function gs(e){const{grid:a,headerRowIndex:s,dataStartRowIndex:t,dataEndRowIndex:r,studentNoCol:n,groupCol:o,fixedGroupName:i,historyColIndices:l,symbolMap:d=we,excludedRowKeys:c=new Set}=e,u=a[s]||[],p=new Map,m=(i||"").trim()||"Genel Grup";for(let y=t;y<=Math.min(r,a.length-1);y++){const k=`row_${y+1}`;if(c.has(k)||e.selectedRows?.size&&y<=(e.selectionEndRowIndex??r)&&!e.selectedRows.has(y))continue;const b=a[y]||[],g=String(b[n]??"").trim();if(!g)continue;const $=(o!==void 0&&o>=0?String(b[o]??"").trim():"")||m;let N=p.get($);N||(N=l.map((v,I)=>{const E=String(u[v]??"").trim();return{colIndex:v,columnLetter:O(v),rawHeader:E,normalizedHeader:hs(E,I+1),marksByStudentNo:{}}}),p.set($,N)),l.forEach((v,I)=>{const E=String(b[v]??""),A=ys(E,d);A&&(N[I].marksByStudentNo[g]=A)})}for(const[y,k]of p.entries())p.set(y,k.filter(b=>Object.keys(b.marksByStudentNo).length>0));return p}async function bs(e,a,s,t){let r=0,n=0;for(const o of s){const i=t.get(o.name)||[];let l=[...o.sessionHeaders||[]],d=[...o.sessionColumns||[]],c=o.totalColumns??26;for(const u of i){const p=await st(e,{spreadsheetId:a,group:{...o,sessionHeaders:l,sessionColumns:d,totalColumns:c},headerTitle:u.normalizedHeader,teacherNote:"Eski Yoklama Aktarımı",marksByStudentNo:u.marksByStudentNo,missingMark:""});l=[...l,u.normalizedHeader],d=[...d,{...u.marksByStudentNo}],c+=p.expandedColumnsBy,n+=p.expandedColumnsBy,r++}o.sessionHeaders=l,o.sessionColumns=d,o.totalColumns=c}return{sessionsImported:r,totalExpandedColumns:n}}async function ks(e,a,s){const t=`'${ne}'!A1:B2`,r=new URL(`${M}/${encodeURIComponent(a)}/values/${encodeURIComponent(t)}`);if(r.searchParams.set("valueInputOption","RAW"),!(await fetch(r.toString(),{method:"PUT",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({range:t,majorDimension:"ROWS",values:[["key","value"],["meta_json",JSON.stringify(s)]]})})).ok)throw new Error("Kaynak eşleştirmesi kaydedilemedi. Lütfen tekrar deneyin.")}function vs(e){const a=e.split("·").map(i=>i.trim()).filter(Boolean),s=a[0]||"",t=a[1]||"09:00",r=a.slice(2).join(" · ")||void 0,n=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s),o=/^(\d{1,2}):(\d{2})$/.exec(t);if(n){const i=Number.parseInt(n[1]||"1",10),l=Number.parseInt(n[2]||"1",10)-1,d=Number.parseInt(n[3]||"2026",10),c=o?Number.parseInt(o[1]||"9",10):9,u=o?Number.parseInt(o[2]||"0",10):0,p=new Date(d,l,i,c,u,0,0);if(!Number.isNaN(p.getTime()))return{takenAtIso:p.toISOString(),courseName:r}}return{takenAtIso:new Date().toISOString(),courseName:e.trim()||void 0}}function aa(e,a){const s=typeof e=="string"?new Date(e):e,t=Number.isNaN(s.getTime())?new Date:s,r=String(t.getDate()).padStart(2,"0"),n=String(t.getMonth()+1).padStart(2,"0"),o=t.getFullYear(),i=String(t.getHours()).padStart(2,"0"),l=String(t.getMinutes()).padStart(2,"0"),d=`${r}.${n}.${o} · ${i}:${l}`,c=(a||"").trim();return c?`${d} · ${c}`:d}function ws(e){return e==="+"?"present":e==="i"?"excused":"absent"}function $s(e,a="Öğretmen"){const s=e.map(n=>({id:n.yoklamaId,name:n.name,students:n.students.filter(o=>o.status==="aktif").map(o=>({id:o.studentNo,firstName:o.fullName,lastName:"",listId:n.yoklamaId,listName:n.name}))})),t=[],r={};for(const n of e){const o=n.sessionHeaders||[],i=n.sessionColumns||[];o.forEach((l,d)=>{if(!l)return;const c=i[d]||{},u=vs(l),p=`${n.yoklamaId}_col_${d}`,m=[];for(const b of n.students){const g=c[b.studentNo];g&&m.push({studentId:b.studentNo,firstName:`${b.studentNo} · ${b.fullName}`,lastName:"",status:ws(g)})}const y=u.courseName?`${n.name} · ${u.courseName}`:n.name,k={id:p,listId:n.yoklamaId,listName:y,courseName:u.courseName,takenAt:u.takenAtIso,takenByName:a,entries:m};t.push(k),r[p]={attendance:k,entries:m}})}return t.sort((n,o)=>new Date(o.takenAt).getTime()-new Date(n.takenAt).getTime()),{lists:s,records:t,sessionDetailsCache:r}}function pe(e,a,s){const t=a.getState().session.displayName||"Öğretmen",{lists:r,records:n,sessionDetailsCache:o}=$s(e,t);a.setState({classes:{groups:e,lists:r,...s},history:{records:n,sessionDetailsCache:o,groupIndex:{}}})}async function nt(e,a){const s=a.getState().session.accessToken;if(!(!s||!e)){a.setState({classes:{activeNotebookId:e,isLoading:!0,loadError:void 0}}),Xe(e),await a.refresh();try{const t=await ds(s,e),n=(a.getState().classes.notebooks||[]).map(o=>o.fileId===e?{...o,name:t.title,meta:t.meta||o.meta}:o);W(n),pe(t.groups,a,{notebooks:n,activeNotebookId:e,isLoading:!1})}catch(t){a.setState({classes:{isLoading:!1,loadError:t instanceof Error?t.message:"Yoklama defteri yüklenemedi."}})}await a.refresh()}}async function Ns(e){const a=e.getState().session.accessToken;if(a){e.setState({classes:{isLoading:!0,loadError:void 0}}),await e.refresh();try{const s=await ts(a),t=e.getState().classes.notebooks||[],r=new Map;for(const l of[...s,...t])r.has(l.fileId)||r.set(l.fileId,l);const n=Array.from(r.values());W(n);const o=e.getState().classes.activeNotebookId,i=n.find(l=>l.fileId===o)?.fileId||n[0]?.fileId||"";if(e.setState({classes:{notebooks:n,activeNotebookId:i,isLoading:!1}}),i){await nt(i,e);return}}catch{e.setState({classes:{isLoading:!1}})}await e.refresh()}}async function Ss(e){const a=e.getState().session.accessToken;if(a)try{const s=await et(a,"connect-notebook");if(!s)return;const t=await as(a,s.id);await qt(a,s.id).catch(()=>{});const r=e.getState().classes.notebooks||[],n=[t,...r.filter(o=>o.fileId!==t.fileId)];W(n),e.setState({classes:{notebooks:n,activeNotebookId:t.fileId}}),w(`"${t.name}" bağlandı.`),await nt(t.fileId,e)}catch(s){w(s instanceof Error?s.message:"Yoklama defteri bağlanamadı.")}}function f(e){return String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function bt(e){return`${O(e.col)}${e.row+1}`}function kt(e){const a=/^([A-Z]+)(\d+)$/i.exec(e.trim());if(!a)return null;const s=(a[1]||"").toUpperCase(),t=Number.parseInt(a[2]||"0",10);if(t<1)return null;let r=0;for(let n=0;n<s.length;n++)r=r*26+(s.charCodeAt(n)-64);return{row:t-1,col:r-1}}function U(e,a){const s=Math.min(e.row,a.row),t=Math.max(e.row,a.row),r=Math.min(e.col,a.col),n=Math.max(e.col,a.col);return{startRow:s,endRow:t,startCol:r,endCol:n,startA1:bt({row:s,col:r}),endA1:bt({row:t,col:n})}}function Be(e,a=500){const s=Math.min(e.length,a);let t=0,r=2;for(let n=0;n<s;n++){const o=e[n]||[];for(let i=0;i<Math.min(o.length,26);i++)String(o[i]??"").trim()!==""&&(t=Math.max(t,n),r=Math.max(r,i))}return{lastRow:t,lastCol:r}}function sa(e,a,s,t){const r=e[a.startRow]||[],n=s?a.startRow+1:a.startRow,o=Math.min(a.endRow,e.length-1),i=!!(t&&t.size>0),l=[];for(let d=a.startCol;d<=a.endCol;d++){const c=O(d),u=String(r[d]??"").trim(),p=s&&u?`${c} — ${u}`:`Sütun ${c}`,m=[];for(let g=n;g<=o&&m.length<3;g++){if(i&&!t.has(g))continue;const $=String((e[g]||[])[d]??"").trim();$&&!m.includes($)&&m.push($)}const y=m.length?` (${m.join(", ")}...)`:"",k=`Sütun ${c}${y}`,b=m.length?`${m.join(", ")}…`:"";l.push({colIndex:d,letter:c,headerLabel:p,sampleLabel:k,sampleText:b,samples:m})}return l}function na(e,a,s,t,r){const n=s?a.startRow+1:a.startRow,o=Math.min(a.endRow,e.length-1),i=t?e.length-1:o,l=!!(r&&r.size>0),d=[];for(let c=n;c<=i;c++){if(l&&c<=o&&!r.has(c))continue;const u=e[c]||[],p={};let m=!1;for(let y=a.startCol;y<=a.endCol;y++){const k=String(u[y]??"").trim();p[y]=k,k&&(m=!0)}m&&d.push({sheetRowNumber:c+1,cells:p})}return d}function Cs(e,a,s,t,r,n){const{lastRow:o}=Be(e,500),i=Math.min(Math.max(o+1,1),500),l=Math.max(4,...e.slice(0,i).map(N=>Math.min(N.length,20))),d=n?.rowPickMode||"range",c=n?.rangeAnchorRow??null,u=a&&s?U(a,s):a?U(a,a):null,p=new Set;if(n?.selectedRows&&n.selectedRows.size>0)for(const N of n.selectedRows)p.add(N);else if(a&&s&&u)for(let N=u.startRow;N<=u.endRow;N++)p.add(N);else a&&p.add(a.row);const m=!!(n?.selectedRows&&n.selectedRows.size>0),y=p.size>0,k=Array.from({length:l},(N,v)=>`<th scope="col" class="col-header-btn ${!!(u&&v>=u.startCol&&v<=u.endCol)?"col-in-range":""}" data-action="wizard-pick-col-header" data-col="${v}" title="Sütun ${O(v)} seç">${O(v)}</th>`).join(""),b=Array.from({length:i},(N,v)=>{const I=e[v]||[],E=p.has(v),A=c!==null?c===v:!!(u&&y&&!m&&v===u.startRow),F=!!(!m&&u&&a&&s&&v===u.endRow),Fe=!!(p.has(0)&&t&&v===0),ie=["range-row",E?"in-range":"",A?"range-row-start":"",F?"range-row-end":"",Fe?"range-row-header":""].filter(Boolean).join(" "),J=A&&F?'<span class="cell-anchor-tag">İlk</span><span class="cell-anchor-tag end">Son</span>':A?'<span class="cell-anchor-tag">İlk</span>':F?'<span class="cell-anchor-tag end">Son</span>':"",Ba=Array.from({length:l},(Cr,Re)=>{const xa=String(I[Re]??"").trim();return`<td class="range-cell ${E&&!!(u&&Re>=u.startCol&&Re<=u.endCol)?"in-range":""}" data-action="wizard-pick-cell" data-row="${v}" data-col="${Re}" title="Satır ${v+1}"><div class="range-cell-inner"><span>${f(xa||"·")}</span></div></td>`}).join("");return`<tr class="${ie}"><th scope="row" class="row-num-col" data-action="wizard-pick-row-header" data-row="${v}" title="Satır ${v+1} seç">${v+1}${J?` ${J}`:""}</th>${Ba}</tr>`}).join("");let g="range-guide-bar",$=d==="single"?"👆 Satırlara tek tek dokunarak ekle veya çıkar":"👇 1. Adım: İlk öğrencinin satırına tıkla";if(c!==null&&d==="range")g="range-guide-bar step-2 tabular-nums",$=`👇 2. Adım: Şimdi son öğrencinin satırına tıkla (Başlangıç: Satır ${c+1})`;else if(y&&(m||a&&s)){const N=!!(u&&p.size===u.endRow-u.startRow+1);g="range-guide-bar done tabular-nums",$=`✓ ${p.size} satır seçildi${N&&u?` (Satır ${u.startRow+1} → ${u.endRow+1})`:""}${r?" +":""}`}else a&&!m&&(g="range-guide-bar step-2 tabular-nums",$=`👇 2. Adım: Şimdi son öğrencinin satırına tıkla (Başlangıç: Satır ${a.row+1})`);return`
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
      ${p.has(0)?`<div class="ios-settings-group"><div class="ios-settings-row"><div class="checkbox-row"><input type="checkbox" id="wizHasHeaderRow" name="wizHasHeaderRow" data-action="wizard-toggle-header-row" ${t?"checked":""} /><label for="wizHasHeaderRow">İlk satır başlık satırıdır (hariç tut)</label></div></div></div>`:""}
    </div>
  `}const Is=["studentNoCol","firstNameCol","lastNameCol","labelCol","groupCol"];function ra(e,a,s){return e.hasHeaderRow?Is.flatMap(t=>{const r=e[t];return r===void 0||r<0||r>=52?[]:[{field:t,column:r,header:String(a[s]?.[r]??"").trim()}]}):[]}function Ts(e,a,s){for(const t of e.primaryHeaders||[])if(e[t.field]===t.column&&String(a[s]?.[t.column]??"").trim()!==t.header)return"İlk tabloda seçilen bir sütunun başlığı değişmiş. Sütunu yeniden seçin veya kaynak tabloyu düzeltin.";return null}function Es(e,a){const s=[],t=(o,i)=>{const l=new Map;o.length||s.push({source:i,kind:"empty-source",key:"",rows:[]});for(const d of o){const c=d.key.trim();if(!c){s.push({source:i,kind:"empty",key:"",rows:[d.rowNumber]});continue}const u=l.get(c)||[];u.push(d),l.set(c,u)}for(const[d,c]of l)c.length>1&&s.push({source:i,kind:"duplicate",key:d,rows:c.map(u=>u.rowNumber)});return l},r=t(e,"primary"),n=t(a,"additional");for(const[o,i]of r)n.has(o)||s.push({source:"primary",kind:"unmatched",key:o,rows:i.map(l=>l.rowNumber)});for(const[o,i]of n)r.has(o)||s.push({source:"additional",kind:"unmatched",key:o,rows:i.map(l=>l.rowNumber)});return s.length?{ok:!1,problems:s}:{ok:!0,pairs:e.map(o=>({primary:o,additional:n.get(o.key.trim())[0]}))}}const x=52;function oa(e,a,s,t,r){const n=u=>!!u?.some(p=>String(p??"").trim()),o=a.filter(u=>n(e[u])).map(u=>({rowNumber:u+1,key:String(e[u]?.[t.primaryKeyCol]??""),index:u})),i=t.startRow+(t.hasHeaderRow?1:0),l=Array.from({length:Math.max(0,t.endRow-i+1)},(u,p)=>i+p).filter(u=>n(s[u])).map(u=>({rowNumber:u+1,key:String(s[u]?.[t.additionalKeyCol]??""),index:u})),d=Es(o,l);if(!d.ok)return{problems:d.problems};const c=e.map(u=>[...u]);for(const u of d.pairs){const p=c[u.primary.index]||(c[u.primary.index]=[]);for(let m=0;m<x;m++)p[t.outputStartCol+m]=String(s[u.additional.index]?.[m]??"")}if(r!==void 0&&t.hasHeaderRow&&c[r])for(let u=0;u<x;u++)c[r][t.outputStartCol+u]=String(s[t.startRow]?.[u]??"");return{grid:c,problems:[]}}function ia(e){return e.map(a=>{const s=a.source==="primary"?"İlk tablo":"Ek tablo",t=a.rows.map(r=>`Satır ${r}`).join(", ");return a.kind==="empty-source"?`${s}: seçili öğrenci satırı yok.`:a.kind==="empty"?`${s}: ${t} için ortak bilgi boş.`:a.kind==="duplicate"?`${s}: ${t} aynı ortak bilgiyi taşıyor (${a.key}).`:`${s}: ${t} için diğer tabloda eşleşme yok (${a.key}).`}).join(" ")}async function Rs(e,a,s,t,r){let n=a;const o=Array.from({length:Math.max(0,r-t+1)},(i,l)=>t+l).filter(i=>!(s.hasHeaderRow&&i===t));for(const[i,l]of(s.additionalSources||[]).entries()){if(!l.sourceFileId||!l.tabName||!Number.isInteger(l.startRow)||!Number.isInteger(l.endRow)||l.startRow<0||l.endRow<l.startRow||l.endRow>=2e3||!Number.isInteger(l.primaryKeyCol)||l.primaryKeyCol<0||l.primaryKeyCol>=l.outputStartCol||!Number.isInteger(l.additionalKeyCol)||l.additionalKeyCol<0||l.additionalKeyCol>=x||l.outputStartCol!==x*(i+1))throw new Error("Ek tablo eşleştirmesi eksik veya geçersiz. Güncelleme durduruldu.");if(l.primaryKeyHeader&&String(n[t]?.[l.primaryKeyCol]??"").trim()!==l.primaryKeyHeader)throw new Error("İlk tablodaki ortak bilgi sütununun başlığı değişmiş. Güncelleme durduruldu.");const d=await Me(e,l.sourceFileId,l.sourceMimeType,async m=>{if(!(await He(e,m)).some(k=>k.title===l.tabName))throw new Error(`Ek tabloda "${l.tabName}" sayfası bulunamadı.`);return Oe(e,m,l.tabName,"A1:AZ2000")}),c=Math.max(0,...d.map(m=>m.length)),u=[s.studentNoCol,s.firstNameCol,s.lastNameCol,s.labelCol,s.groupCol].filter(m=>m!==void 0&&m>=l.outputStartCol&&m<l.outputStartCol+x).map(m=>m-l.outputStartCol);if([l.additionalKeyCol,...u].some(m=>m>=c))throw new Error(`Ek tablodaki gerekli bir sütun bulunamadı (${l.sourceFileName}). Güncelleme durduruldu.`);if(l.columnHeaders?.some((m,y)=>m&&String(d[l.startRow]?.[y]??"").trim()!==m))throw new Error(`Ek tablonun sütun başlıkları değişmiş (${l.sourceFileName}). Güncelleme durduruldu.`);const p=oa(n,o,d,l,s.hasHeaderRow?t:void 0);if(p.problems.length)throw new Error(ia(p.problems));if(!("grid"in p))throw new Error("Ek tablo eşleştirilemedi.");n=p.grid}return n}async function As(e,a){if(a.isBusy||a.errorMsg||!a.mappingValidated||!a.mappingDraft)return;const s=e.getState(),t=s.classes.notebooks||[],r=t.find(o=>o.fileId===s.classes.activeNotebookId);if(!r?.ownedByMe||!r.canEdit||!r.meta){a.errorMsg="Bu tablo için kaynak eşleştirmesi kaydedilemiyor.",await e.refresh();return}const n={...r.meta,sourceMapping:a.mappingDraft};a.isBusy=!0,await e.refresh();try{await ks(s.session.accessToken,r.fileId,n);const o=t.map(i=>i.fileId===r.fileId?{...i,meta:n}:i);W(o),e.setState({classes:{notebooks:o}}),w("Kaynak eşleştirmesi kaydedildi.")}catch(o){a.errorMsg=o instanceof Error?o.message:"Kaynak eşleştirmesi kaydedilemedi."}finally{a.isBusy=!1}await e.refresh()}function Ms(e,a){const s=(e[a.studentNoCol]||"").trim(),t=(e[a.firstNameCol]||"").trim(),r=a.lastNameCol!==void 0&&a.lastNameCol>=0?(e[a.lastNameCol]||"").trim():"",n=(r?`${t} ${r}`.trim():t)||`Öğrenci ${s}`,o=a.labelCol!==void 0&&a.labelCol>=0?(e[a.labelCol]||"").trim():"",i=(a.groupCol!==void 0&&a.groupCol>=0?(e[a.groupCol]||"").trim():"")||a.fixedGroupName||"Genel Grup";return{studentNo:s,fullName:o?`${n} [${o}]`:n,groupName:i}}function Bs(e){switch(e.type){case"added":return`+ Yeni öğrenci: ${e.studentNo} · ${e.fullName} (${e.groupName})`;case"reactivated":return`♻️ Yeniden aktif: ${e.studentNo} · ${e.fullName} (${e.groupName} — pasif satır tekrar aktifleştirilir)`;case"renamed":return`✎ İsim değişti: ${e.studentNo} · ${e.oldFullName||""} → ${e.fullName} (${e.groupName})`;case"transferred":return`↪ Grup değişti: ${e.studentNo} · ${e.fullName} (${e.oldGroupName||"?"} [pasif] → ${e.groupName} [aktif])`;case"missing_in_source":return`? Kaynakta bulunamıyor: ${e.studentNo} · ${e.fullName} (${e.groupName}) — pasife al (eski yoklamalar silinmez)`}}function xs(e,a){const s=a.getState().classes.groups||[],t=e.mappingDraft,r=[...Array.from({length:52},(o,i)=>({index:i,label:`İlk tablo · Sütun ${O(i)}`})),...(t?.additionalSources||[]).flatMap(o=>Array.from({length:52},(i,l)=>({index:o.outputStartCol+l,label:`${o.sourceFileName} · Sütun ${O(l)}`})))];let n="";if(e.mode==="one-time-add")n=`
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
    `;else if(e.mode==="edit-columns"&&t){const o=(i,l=!1)=>(l?`<option value="-1" ${i===void 0||i<0?"selected":""}>— Seçilmedi —</option>`:"")+r.map(d=>`<option value="${d.index}" ${d.index===i?"selected":""}>${f(d.label)}</option>`).join("");n=`
      <fieldset class="wizard-fieldset">
        <legend>Sütun Değiştir / Sütun Ekle (${f(t.tabName)})</legend>
        <div class="row" style="gap:10px">
          <div class="field" style="flex:1">
            <label for="remapStuNoCol">Öğrenci No Sütunu</label>
            <select id="remapStuNoCol">${o(t.studentNoCol)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapFirstCol">Ad / Ad Soyad Sütunu</label>
            <select id="remapFirstCol">${o(t.firstNameCol)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapLastCol">Soyad Sütunu (Ek Sütun)</label>
            <select id="remapLastCol">${o(t.lastNameCol,!0)}</select>
          </div>
          <div class="field" style="flex:1">
            <label for="remapGroupCol">Sınıf / Grup Sütunu</label>
            <select id="remapGroupCol">${o(t.groupCol,!0)}</select>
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
                    <label for="diffChk-${f(o.id)}">${f(Bs(o))}</label>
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
  `}function la(){return{isOpen:!1,mode:"diff",isBusy:!1,errorMsg:"",diffItems:[],selectedDiffIds:new Set,allowBulkLossOverride:!1,mappingDraft:null}}let S=la();function ee(){return S}function xe(){S=la()}function Ds(e){return xs(S,e)}async function qe(e,a=!1){if(S.isBusy)return;S.diffItems=[],S.selectedDiffIds.clear(),S.mappingValidated=!1;const s=e.getState(),t=s.session.accessToken,r=s.classes.activeNotebookId,n=(s.classes.notebooks||[]).find(i=>i.fileId===r),o=S.mappingDraft||n?.meta?.sourceMapping;if(!o||!o.sourceFileId){S.errorMsg='Bu defter için kayıtlı bir Kaynak Google Sheet eşleştirmesi bulunmuyor. "Tek Seferlik Öğrenci Ekle" ile doğrudan öğrenci ekleyebilirsiniz.',S.diffItems=[];return}S.mappingDraft={...o},S.isBusy=!0,S.errorMsg="",await e.refresh();try{let i=await Me(t,o.sourceFileId,o.sourceMimeType,async g=>{if(!(await He(t,g)).some(N=>N.title===o.tabName))throw new Error(`Kaynak dosyada "${o.tabName}" sekmesi bulunamadı veya silinmiş.`);return await Oe(t,g,o.tabName,"A1:AZ2000")});const l=kt(o.startCell),d=kt(o.endCell);if(!l||!d||l.row>=2e3||d.row>=2e3)throw new Error("Kayıtlı satır aralığı geçersiz veya okunabilir sınırın dışında. Güncelleme durduruldu.");const c=U(l,d),u=Ts(o,i,c.startRow);if(u)throw new Error(u);i=await Rs(t,i,o,c.startRow,c.endRow);const p=Math.max(...i.map(g=>g.length),0);if(o.studentNoCol<0)throw new Error("Kaynak listeyi güvenle güncellemek için öğrenci numarası sütunu seçin.");if([o.studentNoCol,o.firstNameCol,o.lastNameCol,o.labelCol,o.groupCol].some(g=>g!==void 0&&g>=p))throw new Error('Kaynak dosyada eşleştirilen Öğrenci No veya Ad Soyad sütunu kaybolmuş. "Sütun Değiştir" ile güncelleyin.');const m=Math.max(c.endCol,...[o.studentNoCol,o.firstNameCol,o.lastNameCol,o.labelCol,o.groupCol].filter(g=>g!==void 0&&g>=0)),k=na(i,{...c,endCol:m},o.hasHeaderRow,o.includeBottomRows).map(({cells:g})=>Ms(g,o)),b=ps(s.classes.groups||[],k,a);b.isSafe?(S.mappingValidated=!0,o.primaryHeaders&&(S.mappingDraft={...o,primaryHeaders:ra(o,i,c.startRow)}),S.diffItems=b.items,S.selectedDiffIds=new Set(b.items.filter(g=>g.selectedByDefault).map(g=>g.id))):S.errorMsg=b.safetyError||"Güvenlik denetimi başarısız oldu."}catch(i){S.errorMsg=i instanceof Error?i.message:"Kaynak dosya okunamadı."}finally{S.isBusy=!1}await e.refresh()}async function Gs(e){await As(e,S)}async function Ls(e){if(S.isBusy||S.errorMsg){w("Önce kaynak listesini hatasız kontrol edin.");return}const a=e.getState(),s=a.session.accessToken,t=a.classes.activeNotebookId||"",r=a.classes.groups||[],n=a.classes.notebooks||[],o=n.find(l=>l.fileId===t),i=S.diffItems.filter(l=>S.selectedDiffIds.has(l.id));if(!i.length){w("Uygulanacak en az 1 değişiklik seçin.");return}S.isBusy=!0,await e.refresh();try{const l=new Set(r.map(p=>p.sheetId)),d=ta(r,i),c=o?.meta&&S.mappingDraft?{...o.meta,sourceMapping:S.mappingDraft}:o?.meta;await Ke(s,t,l,d,c);const u=n.map(p=>p.fileId===t?{...p,meta:c}:p);W(u),pe(d,e,{notebooks:u}),xe(),w(`${i.length} öğrenci değişikliği onaylanarak uygulandı.`)}catch(l){S.isBusy=!1,S.errorMsg=l instanceof Error?l.message:"Değişiklikler uygulanamadı."}await e.refresh()}async function Ps(e,a,s,t){const r=e.trim(),n=a.trim(),o=s.trim();if(!r||!n||!o){w("Öğrenci No, Ad Soyad ve Grup alanları zorunludur.");return}const i=t.getState(),l=i.classes.groups||[];for(const p of l)if(p.students.find(y=>y.studentNo===r&&y.status==="aktif")){w(`Öğrenci No (${r}) zaten ${p.name} grubunda aktif kayıtlı.`);return}const c=l.find(p=>p.name===o)?.students.some(p=>p.studentNo===r&&p.status==="pasif"),u={id:`onetime_${r}`,type:c?"reactivated":"added",studentNo:r,fullName:n,groupName:o,selectedByDefault:!0};S.isBusy=!0,await t.refresh();try{const p=new Set(l.map(y=>y.sheetId)),m=ta(l,[u]);await Ke(i.session.accessToken,i.classes.activeNotebookId||"",p,m),pe(m,t),xe(),w(`${r} · ${n} (${o}) deftere eklendi.`)}catch(p){S.isBusy=!1,S.errorMsg=p instanceof Error?p.message:"Öğrenci eklenemedi."}await t.refresh()}const _s=180*1e3;function da(e=new Date){const a=e.getFullYear(),s=String(e.getMonth()+1).padStart(2,"0"),t=String(e.getDate()).padStart(2,"0"),r=String(e.getHours()).padStart(2,"0"),n=String(e.getMinutes()).padStart(2,"0");return`${a}-${s}-${t}T${r}:${n}`}function ca(){return{isOpen:!1,yoklamaId:"",marksByStudentNo:{},searchQuery:"",dateTimeLocal:da(),courseName:"",showDatePicker:!1,showCourseInput:!1,showSearchInput:!1,isSaving:!1,needsTokenRefresh:!1,lastSavedRecordId:"",lastSavedHeaderTitle:""}}let T=ca();function te(){return T}function Hs(){T=ca()}function Os(e="-"){return e==="-"?"+":e==="+"?"i":"-"}function Ks(e,a=Date.now(),s=_t()){const t=s[e];return t?a-t<_s:!1}function ua(e,a=new Date){const s={};for(const t of e.students)t.status==="aktif"&&(s[t.studentNo]="-");T={isOpen:!0,yoklamaId:e.yoklamaId,marksByStudentNo:s,searchQuery:"",dateTimeLocal:da(a),courseName:"",showDatePicker:!1,showCourseInput:!1,showSearchInput:!1,isSaving:!1,needsTokenRefresh:!1,lastSavedRecordId:"",lastSavedHeaderTitle:""}}function Ys(e){const a=T.marksByStudentNo[e]||"-",s=Os(a);return T.marksByStudentNo[e]=s,s}function Fs(e,a){for(const s of e.students)s.status==="aktif"&&(T.marksByStudentNo[s.studentNo]=a)}function pa(e,a,s,t,r){const o=r.getState().classes.groups||[];let i="";const l=o.map(d=>{if(d.yoklamaId!==e.yoklamaId)return d;const c=[...d.sessionHeaders||[],a],u=[...d.sessionColumns||[],{...s}];return i=`${d.yoklamaId}_col_${c.length-1}`,{...d,sessionHeaders:c,sessionColumns:u,totalColumns:(d.totalColumns??26)+t}});return pe(l,r),i}async function ma(e,a=!1){if(T.isSaving)return!1;const s=e.getState(),t=s.classes.activeNotebookId||"",r=(s.classes.groups||[]).find(l=>l.yoklamaId===T.yoklamaId);if(!t||!r)return w("Aktif yoklama grubu bulunamadı."),!1;const n=`${t}::${r.yoklamaId}`;if(!a&&Ks(n)&&!(typeof window<"u"?window.confirm("Az önce zaten kaydedildi, yeni ders olarak tekrar eklensin mi?"):!0))return!1;const o=aa(T.dateTimeLocal||new Date,T.courseName),i=s.session.displayName||s.session.email||"Öğretmen";if(typeof navigator<"u"&&navigator.onLine===!1){const l={id:`pending_${Date.now()}`,spreadsheetId:t,yoklamaId:r.yoklamaId,sheetId:r.sheetId,groupName:r.name,headerTitle:o,takenAtIso:new Date(T.dateTimeLocal||Date.now()).toISOString(),teacherNote:i,marksByStudentNo:{...T.marksByStudentNo},createdAtMs:Date.now()};return mt(l),w("Çevrimdışısınız. Yoklama cihaz kuyruğuna kaydedildi; internet gelince gönderilecek."),!0}T.isSaving=!0,T.needsTokenRefresh=!1,await e.refresh();try{const l=await st(s.session.accessToken,{spreadsheetId:t,group:r,headerTitle:o,teacherNote:i,marksByStudentNo:T.marksByStudentNo});_a(n);const d=pa(r,o,T.marksByStudentNo,l.expandedColumnsBy,e);return T.isSaving=!1,T.lastSavedRecordId=d,T.lastSavedHeaderTitle=o,w("Yoklama Google Sheets’e kaydedildi."),await e.refresh(),!0}catch(l){if(T.isSaving=!1,is(l))return T.needsTokenRefresh=!0,w('Oturum süresi doldu. "Oturumu Yenile ve Kaydet" düğmesine dokunun.'),await e.refresh(),!1;const d={id:`pending_${Date.now()}`,spreadsheetId:t,yoklamaId:r.yoklamaId,sheetId:r.sheetId,groupName:r.name,headerTitle:o,takenAtIso:new Date(T.dateTimeLocal||Date.now()).toISOString(),teacherNote:i,marksByStudentNo:{...T.marksByStudentNo},createdAtMs:Date.now()};return mt(d),w("Bağlantı hatası: Yoklama bekleyen kuyruğa alındı."),await e.refresh(),!1}}async function zs(e){try{const a=await zt();return e.setState({session:{accessToken:a,isAuthenticated:!0}}),T.needsTokenRefresh=!1,await ma(e,!0)}catch(a){return w(a instanceof Error?a.message:"Oturum yenilenemedi."),!1}}async function fa(e){const a=_e();if(!a.length)return 0;const s=e.getState().session.accessToken;if(!s)return 0;let t=0;const r=e.getState().classes.groups||[];for(const n of a){const o=r.find(i=>i.yoklamaId===n.yoklamaId);if(o)try{const i=await st(s,{spreadsheetId:n.spreadsheetId,group:o,headerTitle:n.headerTitle,teacherNote:n.teacherNote,marksByStudentNo:n.marksByStudentNo});Ha(n.id),pa(o,n.headerTitle,n.marksByStudentNo,i.expandedColumnsBy,e),t++}catch{break}}return t>0&&(w(`Bekleyen ${t} çevrimdışı yoklama Google Sheets’e gönderildi.`),await e.refresh()),t}const H=e=>typeof document<"u"?document.getElementById(e):null;function Q(){if(typeof document>"u")return;const e=te(),a=H("takeDateTimeInput");a?.value&&(e.dateTimeLocal=a.value);const s=H("takeCourseInput");s&&(e.courseName=s.value);const t=H("takeStudentSearchInput");t&&(e.searchQuery=t.value)}async function Us(e,a,s,t){if(e==="open-take-attendance"&&a.yoklamaId){const r=(t.getState().classes.groups||[]).find(n=>n.yoklamaId===a.yoklamaId);return r&&(ua(r),t.navigate("classes"),await t.refresh()),!0}if(e==="close-take-attendance")return Hs(),await t.refresh(),!0;if(e==="take-toggle-date-pill"){Q();const r=te();return r.showDatePicker=!r.showDatePicker,await t.refresh(),!0}if(e==="take-toggle-course-pill"){Q();const r=te();return r.showCourseInput=!r.showCourseInput,await t.refresh(),!0}if(e==="take-toggle-search-box"){Q();const r=te();return r.showSearchInput=!r.showSearchInput,await t.refresh(),!0}if(e==="tap-student-mark"&&a.studentNo)return Q(),Ys(a.studentNo),await t.refresh(),!0;if(e==="take-mark-all"&&(a.symbol==="+"||a.symbol==="-")){Q();const r=te(),n=(t.getState().classes.groups||[]).find(o=>o.yoklamaId===r.yoklamaId);return n&&(Fs(n,a.symbol),await t.refresh()),!0}if(e==="submit-take-attendance")return Q(),await ma(t),!0;if(e==="refresh-token-and-save")return Q(),await zs(t),!0;if(e==="flush-offline-queue")return await fa(t),!0;if(e==="open-roster-update"){xe();const r=ee();return r.isOpen=!0,r.mode=a.mode||"diff",t.navigate("classes"),r.mode==="diff"||r.mode==="edit-columns"?await qe(t):await t.refresh(),!0}if(e.startsWith("roster-")&&ee().isBusy)return!0;if(e==="roster-close-modal")return xe(),await t.refresh(),!0;if(e==="roster-switch-mode"&&a.mode){const r=ee();return r.mode=a.mode,r.errorMsg="",r.mode==="diff"&&!r.diffItems.length?await qe(t):await t.refresh(),!0}if(e==="roster-toggle-diff-item"&&a.diffId){const r=ee();return s.checked?r.selectedDiffIds.add(a.diffId):r.selectedDiffIds.delete(a.diffId),await t.refresh(),!0}if(e==="roster-select-all-diffs"){const r=ee();for(const n of r.diffItems)r.selectedDiffIds.add(n.id);return await t.refresh(),!0}if(e==="roster-apply-selected-diffs")return await Ls(t),!0;if(e==="roster-save-column-remap"){const r=ee();if(r.mappingDraft){const n=Number.parseInt(H("remapStuNoCol")?.value||"0",10),o=Number.parseInt(H("remapFirstCol")?.value||"1",10),i=Number.parseInt(H("remapLastCol")?.value||"-1",10),l=Number.parseInt(H("remapGroupCol")?.value||"-1",10);r.mappingDraft={...r.mappingDraft,studentNoCol:n,firstNameCol:o,lastNameCol:i>=0?i:void 0,groupCol:l>=0?l:void 0},r.mode="diff",await qe(t),await Gs(t)}return!0}if(e==="roster-submit-one-time"){const r=H("oneTimeStuNo")?.value||"",n=H("oneTimeStuName")?.value||"",o=H("oneTimeStuGroup")?.value||"";return await Ps(r,n,o,t),!0}return!1}function js(e,a){const s=te();if(!s.isOpen)return;s.searchQuery=e.value;const t=e.selectionStart??e.value.length;a.refresh().then(()=>{const r=H("takeStudentSearchInput");r&&(r.focus(),r.setSelectionRange(t,t))})}function ge(e){if(e.selectedRows.size===0){e.startCell=null,e.endCell=null;return}const a=Array.from(e.selectedRows),{lastCol:s}=Be(e.previewGrid,500);e.startCell={row:Math.min(...a),col:0},e.endCell={row:Math.max(...a),col:s}}function Vs(e,a,s){const t=[];for(let n=0;n<=s;n++)String((e.previewGrid[n]||[])[a]??"").trim()!==""&&t.push(n);if(!t.length)return;const r=t.every(n=>e.selectedRows.has(n));for(const n of t)r?e.selectedRows.delete(n):e.selectedRows.add(n)}async function qs(e,a,s,t,r){if(e==="wizard-set-row-mode"&&(a.mode==="range"||a.mode==="single"))return s.rowPickMode=a.mode,s.rangeAnchorRow=null,await r.refresh(),!0;if(e==="wizard-select-all-range"){t();const{lastRow:n}=Be(s.previewGrid,500);s.usedSelectAll=!0,s.rowPickMode="single",s.rangeAnchorRow=null;for(let o=0;o<=n;o++)s.selectedRows.add(o);return s.hasHeaderRow=!0,ge(s),await r.refresh(),!0}if(e==="wizard-reset-range")return s.selectedRows.clear(),s.rangeAnchorRow=null,s.startCell=null,s.endCell=null,s.usedSelectAll=!1,await r.refresh(),!0;if(e==="wizard-pick-row-header"&&a.row!==void 0){t();const n=Number.parseInt(a.row,10);return s.selectedRows.has(n)?s.selectedRows.delete(n):s.selectedRows.add(n),s.rangeAnchorRow=null,ge(s),s.selectedRows.has(0)||(s.hasHeaderRow=!1),await r.refresh(),!0}if(e==="wizard-pick-col-header"&&a.col!==void 0){t();const n=Number.parseInt(a.col,10),{lastRow:o}=Be(s.previewGrid,500);return Vs(s,n,o),s.rangeAnchorRow=null,ge(s),s.selectedRows.has(0)||(s.hasHeaderRow=!1),await r.refresh(),!0}if(e==="wizard-pick-cell"&&a.row!==void 0){t();const n=Number.parseInt(a.row,10);if(s.rowPickMode==="single")s.selectedRows.has(n)?s.selectedRows.delete(n):s.selectedRows.add(n),s.rangeAnchorRow=null;else if(s.rangeAnchorRow===null)s.rangeAnchorRow=n,s.selectedRows.add(n);else{const o=Math.min(s.rangeAnchorRow,n),i=Math.max(s.rangeAnchorRow,n);for(let l=o;l<=i;l++)s.selectedRows.add(l);s.rangeAnchorRow=null}return ge(s),s.selectedRows.has(0)||(s.hasHeaderRow=!1),await r.refresh(),!0}return!1}function ya(e){const a=U(e.startCell,e.endCell),s=na(e.grid,a,e.hasHeaderRow,e.includeBottomRows,e.selectedRows),t=(e.fixedGroupName||"").trim()||"Genel Grup",r=e.studentNoCol>=0,n=[];for(const{sheetRowNumber:o,cells:i}of s){const l=(i[e.firstNameCol]||"").trim(),d=e.lastNameCol!==void 0&&e.lastNameCol>=0?(i[e.lastNameCol]||"").trim():"",c=d?`${l} ${d}`.trim():l;if(!r&&!c)continue;const u=`row_${o}`,p=r?(i[e.studentNoCol]||"").trim():`OGR-${o}`,m=e.labelCol!==void 0&&e.labelCol>=0?(i[e.labelCol]||"").trim():"",k=(e.groupCol!==void 0&&e.groupCol>=0?(i[e.groupCol]||"").trim():"")||t;n.push({rowKey:u,sheetRowNumber:o,studentNo:p,fullName:c,label:m||void 0,groupName:k,excluded:e.excludedRowKeys.has(u)})}return n}function Se(e){const a=e.filter(i=>!i.excluded),s=new Set,t=new Set,r=new Set,n=new Map;for(const i of a){if(!i.studentNo){s.add(i.rowKey);continue}const l=n.get(i.studentNo);l?(t.add(i.studentNo),r.add(l),r.add(i.rowKey)):n.set(i.studentNo,i.rowKey)}let o;return a.length===0?o="Aktarılacak en az 1 öğrenci satırı bulunmalıdır.":s.size>0?o=`${s.size} satırda Öğrenci No boş. Eksik satırları ✕ ile çıkarabilir veya Öğrenci No sütununu "Yok" seçebilirsiniz.`:t.size>0&&(o=`Tekrarlanan Öğrenci No tespit edildi (${Array.from(t).slice(0,5).join(", ")}). Her öğrencinin numarası benzersiz olmalıdır.`),{isValid:!o,activeItems:a,emptyStudentNoRowKeys:s,duplicateStudentNos:t,duplicateRowKeys:r,errorMessage:o}}function rt(e,a){const s=[...e];return a==="kaynak_sira"?s:a==="alfabetik"?s.sort((t,r)=>t.fullName.localeCompare(r.fullName,"tr-TR")):s.sort((t,r)=>t.studentNo.localeCompare(r.studentNo,"tr-TR",{numeric:!0}))}function vt(e,a){const s=new Map;for(const t of e){const r=t.groupName.trim()||"Genel Grup",n=t.fullName.trim()||`Öğrenci ${t.studentNo}`,o=t.label?`${n} [${t.label}]`:n,i=s.get(r)||[];i.push({studentNo:t.studentNo.trim(),fullName:o,status:"aktif"}),s.set(r,i)}return Array.from(s.entries()).map(([t,r])=>({name:t,students:rt(r,a)}))}function ha(e,a=101){const s=e.split(/\r?\n/).map(n=>n.trim()).filter(Boolean);let t=a;const r=[];for(const n of s){const o=/^([A-Za-z0-9_-]{1,16})(?:\s*[\t;,|-]\s*|\s+)(.+)$/.exec(n);o&&/\d/.test(o[1]||"")?r.push({studentNo:(o[1]||"").trim(),fullName:(o[2]||"").trim()}):r.push({studentNo:String(t++),fullName:n})}return r}function Ws(e){const a=e.split(/[\r\n,;]+/).map(t=>t.trim().toLowerCase()).filter(Boolean),s=new Set;for(const t of a)t.includes("@")&&t.includes(".")&&s.add(t);return Array.from(s)}function Js(e,a,s){if(a(),e.errorMsg="",e.step===1){if(e.step1Phase==="intro"){e.step1Phase="name";return}if(!e.notebookName){e.errorMsg="Lütfen yoklamalar tablosuna bir ad verin.";return}e.step2Phase="intro",e.step=2;return}if(e.step===2){if(!e.fixedGroupName){e.errorMsg="Lütfen bu yoklamaya bir ad verin.";return}e.manualGroups[0]&&(e.manualGroups[0].name=e.fixedGroupName),e.sourceFileId&&e.sourceTabs.length>1?(e.path="pathA",e.step=4):e.sourceFileId&&e.previewGrid.length>0?(e.path="pathA",e.step=5):e.step=3;return}if(e.step===3){if(e.path==="choose"){e.errorMsg="Lütfen öğrencileri nasıl ekleyeceğinizi seçin.";return}e.step=4;return}if(e.path==="pathA"){if(e.step===5){if(!(e.selectedRows.size>0||!!(e.startCell&&e.endCell))||e.rangeAnchorRow!==null){e.errorMsg="Lütfen tablodan öğrenci satırlarını seçin.";return}e.selectedRows.size>0&&(!e.startCell||!e.endCell)&&ge(e);const r=U(e.startCell,e.endCell);e.firstNameCol=Math.max(r.startCol,Math.min(e.firstNameCol,r.endCol)),e.lastNameCol=Math.min(e.firstNameCol+1,r.endCol),e.namePickPhase="first",e.step=6;return}if(e.step===9){const t=Se(s());if(!t.isValid){e.errorMsg=t.errorMessage||"Öğrenci listesini kontrol edin.";return}}e.step>=6&&e.step<=13&&(e.step+=1);return}if(e.step===4){const t=e.manualGroups.find(n=>n.id===e.activeManualGroupId)||e.manualGroups[0];if(t&&e.manualPasteDraft){const n=ha(e.manualPasteDraft,101);t.students=n.map((o,i)=>({id:`stu_${i+1}`,studentNo:o.studentNo,fullName:o.fullName}))}if(e.manualGroups.reduce((n,o)=>n+o.students.length,0)===0){e.errorMsg="Lütfen en az 1 öğrenci satırı yapıştırın.";return}e.step=5}}function ga(){return{isOpen:!1,path:"choose",step:1,isBusy:!1,errorMsg:"",notebookName:"",createdNotebookId:"",appendToNotebookId:"",step1Phase:"intro",step2Phase:"intro",sourceFileId:"",sourceFileName:"",sourceMimeType:"",tempConvertedSheetId:"",sourceTabs:[],selectedTabName:"",previewGrid:[],usedSelectAll:!1,rowPickMode:"range",rangeAnchorRow:null,selectedRows:new Set,startCell:null,endCell:null,hasHeaderRow:!0,includeBottomRows:!1,keepSourceLink:!0,showAdvanced:!1,studentNoCol:-1,nameMode:"single",namePickPhase:"first",firstNameCol:0,lastNameCol:1,labelCol:-1,groupMode:"fixed",groupCol:-1,fixedGroupName:"",currentBlockGroupName:"",stagedBlocks:[],excludedRowKeys:new Set,showExcludeList:!1,extrasPhase:"ask",extrasExpanded:!1,importLegacyHistory:!1,legacyHistoryCols:new Set,legacyPresentTokens:"+, var, v, p, 1, evet, ✓",legacyAbsentTokens:"-, yok, y, a, 0, hayır",legacyExcusedTokens:"i, izinli, izin, r, raporlu",sortMode:"kaynak_sira",courseTagsInput:"",shares:[],shareRoleDraft:"writer",readyPhase:"ask",shareEmailDraft:"",manualGroups:[{id:"grp_1",name:"9-A",students:[]}],activeManualGroupId:"grp_1",manualPasteDraft:""}}function re(){return{phase:"ask",fileId:"",fileName:"",mimeType:"",tabs:[],tabName:"",grid:[],startRow:null,endRow:null,hasHeader:!1,primaryKeyCol:-1}}function me(e){return e.extraSources||(e.extraSources={originalGrid:e.previewGrid,originalEndCol:e.endCell?.col??0,sources:[],draft:re()}),e.extraSources}function Zs(e){e.extraSources&&(e.previewGrid=e.extraSources.originalGrid,e.endCell&&(e.endCell.col=e.extraSources.originalEndCol),e.extraSources=void 0)}function ba(e){if(e.selectedRows.size)return[...e.selectedRows].sort((t,r)=>t-r).filter(t=>!(e.hasHeaderRow&&t===e.startCell?.row));if(!e.startCell||!e.endCell)return[];const a=Math.min(e.startCell.row,e.endCell.row),s=Math.max(e.startCell.row,e.endCell.row);return Array.from({length:s-a+1},(t,r)=>a+r).filter(t=>!(e.hasHeaderRow&&t===a))}function ka(e){if(e.path!=="pathA"||!e.importLegacyHistory||!e.legacyHistoryCols.size||!e.startCell||!e.endCell)return new Map;const a=U(e.startCell,e.endCell);return gs({grid:e.previewGrid,headerRowIndex:a.startRow,dataStartRowIndex:e.hasHeaderRow?a.startRow+1:a.startRow,dataEndRowIndex:e.includeBottomRows?e.previewGrid.length-1:a.endRow,studentNoCol:e.studentNoCol,groupCol:e.groupMode==="column"?e.groupCol:void 0,fixedGroupName:e.groupMode==="fixed"?e.fixedGroupName||e.notebookName:void 0,historyColIndices:Array.from(e.legacyHistoryCols).sort((s,t)=>s-t),symbolMap:fs(e.legacyPresentTokens,e.legacyAbsentTokens,e.legacyExcusedTokens),excludedRowKeys:e.excludedRowKeys,selectedRows:e.selectedRows,selectionEndRowIndex:a.endRow})}async function wt(e,a,s,t){const r=new Map;s.forEach((n,o)=>{const i=t[o];i?.length&&r.set(n.name,i)}),r.size&&await bs(e,a,s,r)}function Qs(e){if(typeof document>"u")return;const a=m=>document.getElementById(m)?.value.trim()??null,s=a("wizNotebookName");s!==null&&(e.notebookName=s);const t=a("wizFixedGroupName")??a("wizCurrentGroupName");t!==null&&(e.fixedGroupName=t,e.currentBlockGroupName=t);const r=a("wizCourseTagsInput");r!==null&&(e.courseTagsInput=r);const n=a("wizLegacyPresent");n!==null&&(e.legacyPresentTokens=n);const o=a("wizLegacyAbsent");o!==null&&(e.legacyAbsentTokens=o);const i=a("wizLegacyExcused");i!==null&&(e.legacyExcusedTokens=i);const l=a("wizManualGroupNameInput"),d=e.manualGroups.find(m=>m.id===e.activeManualGroupId)||e.manualGroups[0];d&&l&&(d.name=l);const c=a("wizPasteStudentsText");c!==null&&(e.manualPasteDraft=c);const u=typeof document<"u"?document.getElementById("wizReadyShareEmail"):null;u&&(e.shareEmailDraft=u.value.trim());const p=document.getElementById("wizAdvancedDetails");p&&(e.showAdvanced=p.open)}function Xs(e,a){const s=new Map,t=[...e.stagedBlocks.map(r=>({items:r.items,generated:r.generatedIds===!0})),{items:a.filter(r=>!r.excluded),generated:e.studentNoCol<0}];for(const r of t)for(const n of r.items){const o=n.studentNo.trim();if(s.has(o)&&(r.generated||s.get(o)))return o;s.set(o,!!(s.get(o)||r.generated))}return null}function en(e){if(e.path!=="pathA")return null;if(e.importLegacyHistory&&e.studentNoCol<0)return"Eski yoklamaları aktarmak için öğrenci numarası sütununu seçin.";if(!e.keepSourceLink)return null;if(e.appendToNotebookId)return"Mevcut tabloya eklenen yoklama için kaynak bağlantısı saklanamıyor. Geri dönüp tek seferlik aktarımı seçin.";if(e.studentNoCol<0)return"Listeyi sonradan güvenle güncellemek için öğrenci numarası sütunu seçin. Numara yoksa geri dönüp bağlantıyı kapatın.";if(e.stagedBlocks.length)return"Birden fazla yoklamanın kaynak bağlantısı henüz ayrı ayrı saklanamıyor. Geri dönüp bağlantıyı kapatın veya yoklamaları ayrı oluşturun.";if(e.excludedRowKeys.size)return"Çıkarılan öğrenciler kaynak bağlantısında hatırlanamıyor. Geri dönüp bağlantıyı kapatın veya seçim aralığını değiştirin.";if(e.startCell&&e.endCell&&e.selectedRows.size){const a=Math.abs(e.endCell.row-e.startCell.row)+1;if(e.selectedRows.size!==a)return"Ayrı ayrı seçilen satırlar kaynak bağlantısında hatırlanamıyor. Kesintisiz bir aralık seçin veya bağlantıyı kapatın."}return null}function tn(e){const a=new Map;return e.map(s=>{const t=(a.get(s.name)||0)+1;return a.set(s.name,t),t===1?s:{...s,name:`${s.name} (${t})`}})}function an(e,a){if(e.path==="pathA"){const r=en(e);if(r)return{error:r};if(Xs(e,a))return{error:"Farklı yoklamalardaki otomatik kimlikler çakışıyor. Öğrenci numarası seçin veya yoklamaları ayrı tablolar olarak oluşturun."};const n=[],o=[];for(const l of e.stagedBlocks){const d=Se(l.items);if(!d.isValid)return{error:`"${l.groupName}" listesinde hata var: ${d.errorMessage}`};const c=(l.groupMode||e.groupMode)==="fixed"?d.activeItems.map(u=>({...u,groupName:l.groupName})):d.activeItems;for(const u of vt(c,e.sortMode))o.push({name:u.name,students:u.students.map(p=>({...p,status:"aktif"}))}),n.push(l.legacySessions?.get(u.name)||[])}if(a.length>0||e.stagedBlocks.length===0){const l=Se(a);if(!l.isValid)return{error:l.errorMessage||"Öğrenci listesinde doğrulama hatası var."};const d=ka(e);for(const c of vt(l.activeItems,e.sortMode))o.push({name:c.name,students:c.students.map(u=>({...u,status:"aktif"}))}),n.push(d.get(c.name)||[])}let i;if(e.keepSourceLink&&e.startCell&&e.endCell){const l=U(e.startCell,e.endCell);i={sourceFileId:e.sourceFileId,sourceFileName:e.sourceFileName,sourceMimeType:e.sourceMimeType||void 0,tabName:e.selectedTabName,startCell:l.startA1,endCell:l.endA1,includeBottomRows:e.includeBottomRows,hasHeaderRow:e.hasHeaderRow,studentNoCol:e.studentNoCol,firstNameCol:e.firstNameCol,lastNameCol:e.nameMode==="split"?e.lastNameCol:void 0,labelCol:e.labelCol>=0?e.labelCol:void 0,groupCol:e.groupMode==="column"?e.groupCol:void 0,fixedGroupName:e.groupMode==="fixed"?e.fixedGroupName||e.notebookName:void 0,additionalSources:e.extraSources?.sources.length?e.extraSources.sources:void 0},e.hasHeaderRow&&(i.primaryHeaders=ra(i,e.previewGrid,l.startRow))}return{payload:{groups:tn(o),sourceMapping:i,legacyByGroup:n}}}const s=e.manualGroups.filter(r=>r.students.length>0);return s.length?{payload:{groups:s.map(r=>({name:r.name,students:rt(r.students.map(n=>({studentNo:n.studentNo,fullName:n.fullName,status:"aktif"})),e.sortMode).map(n=>({...n,status:"aktif"}))}))}}:{error:"En az 1 öğrenci grubu oluşturmalısınız."}}async function sn(e,a,s,t){e.errorMsg="";const r=a.getState().session.accessToken,n=an(e,s);if(n.error||!n.payload){e.errorMsg=n.error||"Öğrenci listesi hazırlanamadı.",await a.refresh();return}const o=e.courseTagsInput.split(",").map(i=>i.trim()).filter(Boolean);e.isBusy=!0,await a.refresh();try{if(e.appendToNotebookId){const c=a.getState(),p=(c.classes.notebooks||[]).find(v=>v.fileId===e.appendToNotebookId);if(!p)throw new Error("Hedef yoklamalar tablosu bulunamadı.");const m=c.classes.groups||[],y=new Set(m.map(v=>v.sheetId)),k=new Set(m.map(v=>v.name.toLocaleLowerCase("tr-TR"))),b=Math.max(200,...m.map(v=>v.sheetId)),g=n.payload.groups.map((v,I)=>{let E=v.name,A=2;for(;k.has(E.toLocaleLowerCase("tr-TR"));)E=`${v.name} (${A++})`;k.add(E.toLocaleLowerCase("tr-TR"));const F=b+I+1;return{yoklamaId:`yoklama_${F}_${Date.now()}_${I}`,sheetId:F,name:E,students:v.students,sessionHeaders:[],sessionColumns:[],totalColumns:oe}}),$=[...m,...g];await Ke(r,p.fileId,y,$,p.meta),await wt(r,p.fileId,g,n.payload.legacyByGroup||[]),t(),pe($,a);const N=p.name.replace(/^eYoklama\s*[—-]\s*/i,"");e.isBusy=!1,e.isOpen=!1,e.appendToNotebookId="",w(`${g.length} yoklama "${N}" tablosuna eklendi!`),await a.refresh();return}const i=await os(r,{notebookName:e.notebookName,groups:n.payload.groups,meta:{sortMode:e.sortMode,courseTags:o,sourceMapping:n.payload.sourceMapping}});await wt(r,i.notebook.fileId,i.groups,n.payload.legacyByGroup||[]);const l=a.getState().classes.notebooks||[],d=[i.notebook,...l.filter(c=>c.fileId!==i.notebook.fileId)];W(d),Xe(i.notebook.fileId),t(),pe(i.groups,a,{notebooks:d,activeNotebookId:i.notebook.fileId}),e.isBusy=!1,e.createdNotebookId=i.notebook.fileId,e.readyPhase="ask",e.shareEmailDraft="",e.step=e.path==="pathA"?15:6,w(`"${i.notebook.name}" hazır!`)}catch(i){e.isBusy=!1,e.errorMsg=i instanceof Error?i.message:"Yoklamalar tablosu oluşturulamadı."}await a.refresh()}function nn(e){const a=!!e?.isBusy;return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrencileri nereden alalım?</h2>
        <p class="muted tiny" style="margin:0">Öğrenci listeni eklemek için sana en kolay gelen yolu seç.</p>
      </div>

      <div class="ios-option-list" style="gap:12px">
        <button
          type="button"
          class="ios-option-card ${a?"loading":""}"
          data-action="wizard-pick-source-sheet"
          ${a?"disabled":""}
        >
          <div class="ios-option-copy">
            <span class="onboarding-eyebrow">Hazır Tablo · Yalnızca Okunur</span>
            <strong class="ios-option-title">
              ${a?"Tablo Açılıyor…":"Google E-Tablo’dan Seç"}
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
          ${a?"disabled":""}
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
  `}function rn(e){const a=e.manualGroups.find(s=>s.id===e.activeManualGroupId)||e.manualGroups[0];return`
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
          value="${f(a?.name||"9-A")}"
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

      ${a&&a.students.length>0?`<div class="notice success tiny">${a.students.length} öğrenci eklendi.</div>`:""}

      <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `}function on(e){const a=e.manualGroups.find(t=>t.id===e.activeManualGroupId)||e.manualGroups[0],s=a?.students||[];return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Son kontrol</h2>
        <p class="muted tiny tabular-nums" style="margin:0">
          <strong>${f(e.notebookName)}</strong> · ${f(a?.name||"9-A")} (${s.length} öğrenci)
        </p>
      </div>

      <div class="ios-review-list">
        ${s.map(t=>`
          <div class="row between share-chip-row">
            <span><strong>${f(t.studentNo)}</strong> · ${f(t.fullName)}</span>
            <button
              type="button"
              class="btn danger small"
              data-action="wizard-remove-manual-student"
              data-student-id="${f(t.id)}"
              aria-label="${f(t.fullName)} öğrencisini çıkar"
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
  `}const ot='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="flex:0 0 18px"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" fill="#0F9D58"/><path d="M14 2v6h6l-6-6z" fill="#87CEAC"/><path d="M7.5 11.5h9v1.4h-9zm0 2.6h9v1.4h-9zm0 2.6h9v1.4h-9zM10.8 11.5h1.4v6.6h-1.4z" fill="#fff"/></svg>';function ln(e){const a=e.step===1&&e.step1Phase==="intro"||!!e.appendToNotebookId&&e.step===2,s=e.path==="pathA"?e.step>=15:e.path==="pathB"&&e.step>=6;return`<div class="row between">
    ${a||s?"<span></span>":`<button type="button" class="btn secondary small" data-action="wizard-prev-step" ${e.isBusy?"disabled":""}>← Geri</button>`}
    <span class="tiny muted">${e.path==="pathA"&&e.step>=15?"Tamamlandı ✓":"Kurulum"}</span>
  </div>`}function dn(e){const a=e.notebookName.trim()||"Yoklamalar Tablosu",s=e.step1Phase==="name",t=s?"mini-dimmed":"",r=`
    <div class="mini-sheet-mockup" aria-hidden="true">
      <div class="mini-sheet-topbar ${s?"glow":""}">
        ${ot}
        <span id="wizMiniSheetTopTitle">${f(a)}</span>
      </div>
      <div class="mini-sheet-grid-hint ${s?"mini-dimmed":""}">
        <div class="mini-grid-bar" style="width:72%"></div>
        <div class="mini-grid-bar" style="width:54%"></div>
      </div>
      <div class="mini-sheet-tabs">
        
        <span class="mini-tab ${t}">Matematik</span>
        <span class="mini-tab ${t}">Türkçe</span>
        <span class="mini-tab ${t}">Edebiyat</span>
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
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step1-ack" data-read-delay="1800" disabled>
          Anladım, Devam Et
        </button>
      </div>
    `}function va(e,a){return a?.sources.length?e.map(s=>{const t=a.sources.find(n=>s.colIndex>=n.outputStartCol&&s.colIndex<n.outputStartCol+x);if(!t)return s;const r=`${O(s.colIndex-t.outputStartCol)} · ${t.sourceFileName}`;return{...s,letter:r,headerLabel:`Sütun ${r}`}}):e}function cn(e,a,s,t,r){const n=x*(1+(r?.sources.length||0)),o=Math.min(n,Math.max(0,...a.map(l=>e[l]?.length||0)));return Array.from({length:o},(l,d)=>{const c=[...new Set(a.map(y=>String(e[y]?.[d]??"").trim()).filter(Boolean))].slice(0,3);if(!c.length)return"";const u=r?.sources.find(y=>d>=y.outputStartCol&&d<y.outputStartCol+x),p=u?.sourceFileName||t,m=u?d-u.outputStartCol:d;return`<button type="button" class="ios-option-card" data-action="${s}" data-col="${d}"><span class="ios-option-copy"><strong class="ios-option-title">${f(p)} · Sütun ${O(m)}</strong><span class="ios-option-sub">${f(c.join(" · "))}</span></span><span class="ios-chevron" aria-hidden="true">›</span></button>`}).join("")||'<p class="notice">Seçili satırlarda dolu sütun bulunamadı.</p>'}function un(e){const a=me(e),s=a.draft;if(s.phase==="ask"){const l=a.sources.map(c=>`<li>${f(c.sourceFileName)} · ${f(c.tabName)}</li>`).join(""),d=e.sourceTabs.some(c=>c.title!==e.selectedTabName&&!a.sources.some(u=>u.sourceFileId===e.sourceFileId&&u.tabName===c.title));return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Öğrencilerin başka bir sayfa veya tabloda bilgisi var mı?</h2>
      <p class="muted tiny">Varsa sayfa veya tablo ekle. Aynı öğrencileri iki kaynakta da bulunan, değişmeyen ve benzersiz bir bilgiyle eşleştireceğiz.</p>
      ${l?`<ul>${l}</ul>`:""}
      ${d?`<button type="button" class="btn wizard-primary-cta" data-action="wizard-extra-same-file" ${e.isBusy?"disabled":""}>Bu Dosyadan Başka Sayfa Seç</button>`:""}
      <button type="button" class="btn ${d?"secondary":""} wizard-primary-cta" data-action="wizard-extra-pick" ${e.isBusy?"disabled":""}>${l?"Başka Tablo Ekle":"Başka Tablo Seç"}</button>
      <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extra-done" ${e.isBusy?"disabled":""}>${l?"Devam Et":"Hayır, Devam Et"}</button></div>`}if(s.phase==="tabs")return`<div class="stack wizard-focus-stage"><span class="muted tiny">${f(s.fileName)}</span><h2 id="wizTitle" class="wizard-hero-question">Bilgiler hangi sayfada?</h2><div class="ios-option-list">${s.tabs.map(l=>`<button type="button" class="ios-option-card" data-action="wizard-extra-tab" data-tab-title="${f(l.title)}" ${e.isBusy?"disabled":""}><strong>${f(l.title)}</strong><span class="ios-chevron" aria-hidden="true">›</span></button>`).join("")}</div></div>`;if(s.phase==="rows"){const l=s.grid.slice(0,500),d=Math.min(x,Math.max(1,...l.map(m=>m.length))),c=Array.from({length:d},(m,y)=>`<th scope="col">${O(y)}</th>`).join(""),u=l.map((m,y)=>{const k=s.startRow!==null&&(s.endRow===null?y===s.startRow:y>=Math.min(s.startRow,s.endRow)&&y<=Math.max(s.startRow,s.endRow)),b=Array.from({length:d},(g,$)=>`<td>${f(String(m[$]??"")||"·")}</td>`).join("");return`<tr class="range-row ${k?"in-range":""}"><th scope="row" class="row-num-col"><button type="button" class="btn secondary small" data-action="wizard-extra-row" data-row="${y}" aria-pressed="${k}">${y+1}</button></th>${b}</tr>`}).join("");return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Ek tablodaki öğrenci satırlarını seç</h2><p class="muted tiny">İlk ve son satırın numarasına dokun. Tabloda aşağı ve yana kaydırabilirsin. İlk 500 satır gösterilir.</p><div class="range-guide-bar" role="status">${s.startRow===null?"Önce ilk satırı seç.":s.endRow===null?"Şimdi son satırı seç.":`Satır ${Math.min(s.startRow,s.endRow)+1} → ${Math.max(s.startRow,s.endRow)+1}`}</div><div tabindex="0" role="region" aria-label="Ek tablo satırları" class="table-wrapper range-grid-wrapper"><table class="range-grid-table"><thead><tr><th scope="col">Satır</th>${c}</tr></thead><tbody>${u}</tbody></table></div>
      ${s.endRow!==null?`<button type="button" class="btn secondary" data-action="wizard-extra-header" aria-pressed="${s.hasHeader}">İlk satır başlık: ${s.hasHeader?"Evet":"Hayır"}</button>`:""}
      <button type="button" class="btn wizard-primary-cta" data-action="wizard-extra-rows-next" ${s.endRow===null?"disabled":""}>Devam Et</button></div>`}const t=s.phase==="primary-key",r=s.startRow??0,n=s.endRow??r,o=t?ba(e):Array.from({length:Math.abs(n-r)+1},(l,d)=>Math.min(r,n)+d).filter(l=>!(s.hasHeader&&l===Math.min(r,n))),i=t?e.sourceFileName:s.fileName;return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">${t?a.sources.length?"Seçtiğin tablolardaki ortak bilgiyi seç":"İlk tablodaki ortak bilgiyi seç":"Ek tablodaki aynı bilgiyi seç"}</h2><p class="muted tiny">Her öğrencide benzersiz, iki tabloda birebir aynı ve değişmeyen bir bilgi seç. İsim veya satır sırası seçme; değişmeyen bir öğrenci kodu gibi bir bilgi kullan.</p><div class="ios-option-list scrollable">${cn(t?e.previewGrid:s.grid,o,t?"wizard-extra-primary-key":"wizard-extra-additional-key",i,t?a:void 0)}</div></div>`}function We(e,a,s){const t=e.filter(r=>r.samples.length>0&&!(s&&s.has(r.colIndex)));return t.length?`
    <div class="sheet-col-grid">
      ${t.map(r=>{const n=r.samples.slice(0,3).map(o=>`<div class="sheet-col-cell">${f(o)}</div>`).join("");return`
            <button
              type="button"
              class="sheet-col-card"
              data-action="${f(a)}"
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
  `:'<div class="notice tiny">Seçilen satırlarda uygun sütun bulunamadı. Lütfen satır aralığını kontrol edin.</div>'}function $t(e){return e==="single"?`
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
  `}function pn(e){const a=e.startCell||{row:0,col:0},s=e.endCell||{row:Math.min(e.previewGrid.length-1,20),col:4},t=U(a,s),r=va(sa(e.previewGrid,t,e.hasHeaderRow,e.selectedRows.size>0?e.selectedRows:void 0),e.extraSources);if(e.step===6)return`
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
              ${$t("single")}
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
              ${$t("split")}
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;if(e.step===7){const l=e.nameMode==="split"&&e.namePickPhase==="last",d=r.find(p=>p.colIndex===e.firstNameCol)?.letter||"",c=e.nameMode==="single"?"İsim (Ad Soyad) sütununu seç":l?"Soyad sütununu seç":"Ad sütununu seç",u=l?new Set([e.firstNameCol]):void 0;return`
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">${c}</h2>
          <p class="muted tiny" style="margin:0">
            ${l?`Ad için <strong>Sütun ${f(d)}</strong> seçildi. Şimdi soyad sütununa tıkla.`:e.nameMode==="split"?"Sonraki adımda soyad sütununu seçeceksin.":"Tablodaki örnek kayıtlara bakıp doğru sütuna dokun."}
          </p>
        </div>

        ${We(r,"wizard-pick-name-col",u)}
      </div>
    `}if(e.step===8){const l=new Set([e.firstNameCol,...e.nameMode==="split"?[e.lastNameCol]:[]]);return`<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Öğrenci numarası hangi sütunda?</h2>
      <p class="muted tiny">Numara varsa sütununu seç. Yoksa bu listeyi tek seferlik aktarabilirsin.</p>
      ${We(r,"wizard-pick-studentno-col",l)}
      <button type="button" class="btn secondary" data-action="wizard-initial-no-skip">Numara yok</button></div>`}const n=new Set([e.firstNameCol,...e.nameMode==="split"?[e.lastNameCol]:[],...e.studentNoCol>=0?[e.studentNoCol]:[]]),o=e.extraSources?.sources.length||0,i=e.sourceTabs.some(l=>l.title!==e.selectedTabName&&!(e.extraSources?.sources||[]).some(d=>d.sourceFileId===e.sourceFileId&&d.tabName===l.title));return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          Öğrencilerin yanında bir bilgi gösterilsin mi?
        </h2>
        <p class="muted tiny" style="margin:0">Herhangi bir sütunu etiket olarak seçebilir veya başka sayfa/tablodan bilgi çekebilirsin. Liste bölünmez.</p>
      </div>

      ${o>0?`<div class="notice success tiny">✓ ${o} ek kaynaktan sütunlar eklendi. Aşağıdan göstermek istediğin sütunu seçebilirsin.</div>`:""}

      ${We(r,"wizard-pick-label-col",n)}

      <div class="stack" style="gap:8px">
        ${i?`<button type="button" class="btn secondary" data-action="wizard-open-extra-same-file" ${e.isBusy?"disabled":""}>Bu Dosyadan Başka Sayfadan Çek</button>`:""}
        <button type="button" class="btn secondary" data-action="wizard-open-extra-other-file" ${e.isBusy?"disabled":""}>Başka Tablodan Bilgi Çek</button>
        <button type="button" class="btn secondary" data-action="wizard-skip-label-col">
          Gerek yok, atla
        </button>
      </div>
    </div>
  `}const mn={"source-sync":{title:"Kaynak tablonla bu bağlantı açık kalsın mı?",body:"Sen kendi bilgisayarından Google E-Tablonu açarsın; elle yeni bir öğrenci eklersin, silersin veya adını değiştirirsin → sonra eYoklama’da istersen bu değişiklikler önüne gelir, onaylarsan yoklaman da güncellenir."},"bottom-rows":{title:"Listenin altına yeni kişi eklenirse onu da al",body:"Seçtiğin son satırın hemen altına yeni öğrenci yazarsan onu da dahil edelim mi? (Altında başka sınıf bloğu varsa Hayır de.)"},"sort-mode":{title:"Öğrenci Sıralaması",body:"Tablodaki sıra okul listendeki mevcut dizilişi korur. Alfabetik (A–Z) ise isimleri harf sırasına göre dizerek hızlı arama sağlar."},"split-groups":{title:"Farklı sınıfları ayrı yoklamalara böl",body:"Listende 1A ve 1B gibi şubeler tek sütunda yazıyorsa her şubeye ayrı yoklama sayfası açabilir veya hepsini tek listede tutup sadece yanına etiket koyabilirsin."},"legacy-import":{title:"Eski yoklama geçmişini aktar",body:"Mevcut Google E-Tablonda daha önce alınmış + / - / i sütunları varsa onları tarih geçmişin olarak tek seferde içeri alabilirsin."},"student-no":{title:"Öğrenci No sütunu",body:"Her öğrencinin okul numarası varsa isim değişikliğinde veya sınıf transferinde öğrenci geçmişi kaybolmadan takip edilir. Yoksa otomatik numara üretilir."}};function Ce(e,a="kaynak_sira"){if(e==="source-sync")return`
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
    `;const s=a==="alfabetik";return`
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
  `}function fn(e){const a=mn[e];return`
    <div
      class="pref-help-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefHelpTitle"
    >
      <div class="pref-help-modal card stack" style="gap:14px">
        <div class="row between" style="gap:10px">
          <h3 id="prefHelpTitle" style="margin:0;font-size:1.02rem;font-weight:750">
            ${f(a.title)}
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
        ${Ce(e)}
        <p class="muted tiny" style="margin:0;line-height:1.5">${f(a.body)}</p>
        <button
          type="button"
          class="btn wizard-primary-cta"
          data-action="settings-close-help-guide"
        >
          Tamam, Anladım
        </button>
      </div>
    </div>
  `}function yn(e){const a=e.stagedBlocks.length>0,s=a||!!e.appendToNotebookId||e.step2Phase==="name",t="Yoklama Ekle",r=e.fixedGroupName.trim()||t,n=s?"mini-dimmed":"",o=`
    <div class="mini-sheet-mockup" aria-hidden="true">
      <div class="mini-sheet-topbar ${n}">
        ${ot}
        <span>${f(e.notebookName||"Yoklamalar Tablosu")}</span>
      </div>
      <div class="mini-sheet-grid-hint ${n}">
        <div class="mini-grid-bar" style="width:72%"></div>
        <div class="mini-grid-bar" style="width:54%"></div>
      </div>
      <div class="mini-sheet-tabs">
        <span
          id="wizMiniTabActiveName"
          class="mini-tab active ${s?"glow":""}"
          data-fallback="${f(t)}"
        >${f(r)}</span>
        <span class="mini-tab ${n}">Matematik</span>
        <span class="mini-tab ${n}">Kimya</span>
      </div>
    </div>
  `;if(!s)return`
      <div class="stack wizard-focus-stage">
        ${o}
        <p id="wizTitle" style="margin:0;line-height:1.5;font-size:0.95rem">
          <strong>${f(e.notebookName||"Yoklamalar Tablosu")}</strong> tek bir Google E-Tablo dosyan olacak. Her sınıf/ders yoklaman içinde ayrı bir sekme olarak duracak.
        </p>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step2-ack" data-read-delay="1800" disabled>
          Anladım, Devam Et
        </button>
      </div>
    `;const i=a?`<div class="row" style="gap:6px;flex-wrap:wrap">
        ${e.stagedBlocks.map(l=>`<span class="pill" style="color:var(--green)">✓ ${f(l.groupName)} · ${l.items.length}</span>`).join("")}
      </div>`:"";return`
    <div class="stack wizard-focus-stage">
      ${o}
      ${i}

      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          ${a?"Sıradaki yoklamanın adı ne olsun?":"Bu yoklamanın adı ne olsun?"}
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
  `}function hn(e,a,s,t){const r=e.filter(d=>d.samples.length>0||d.colIndex===a),o=r.length+0>=6?"scrollable":"",i="",l=r.map(d=>{const c=d.colIndex===a,u=d.headerLabel.startsWith(`${d.letter} — `)?`Sütun ${d.letter} · ${d.headerLabel.slice(d.letter.length+3)}`:`Sütun ${d.letter}`;return`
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
      `}).join("");return`<div class="ios-option-list ${o}">${i}${l}</div>`}function gn(e){const a=e.fixedGroupName||e.notebookName||"Yoklama";if(e.step===4)return`
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <span class="tiny muted">${f(e.sourceFileName)}</span>
          <h2 id="wizTitle" class="wizard-hero-question">
            Bu dosyada <strong>${f(a)}</strong> öğrencileri hangi sayfada?
          </h2>
        </div>

        <div class="ios-option-list">
          ${e.sourceTabs.map(t=>`
            <button
              type="button"
              class="ios-option-card ${e.isBusy?"loading":""}"
              data-action="wizard-choose-tab"
              data-tab-title="${f(t.title)}"
              ${e.isBusy?"disabled":""}
            >
              <div class="ios-option-copy">
                <strong class="ios-option-title">${f(t.title)}</strong>
                <span class="ios-option-sub tabular-nums">${t.rowCount} satır</span>
              </div>
              <span class="ios-chevron" aria-hidden="true">›</span>
            </button>
          `).join("")}
        </div>

        <button type="button" class="btn secondary" data-action="wizard-pick-source" ${e.isBusy?"disabled":""}>
          Başka Dosya Seç
        </button>
      </div>
    `;const s=e.rangeAnchorRow===null&&(e.selectedRows.size>0||!!(e.startCell&&e.endCell));return`
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <div class="row between">
          <span class="tiny muted">${f(e.selectedTabName)}</span>
        </div>
        <h2 id="wizTitle" class="wizard-hero-question">${f(a)} öğrencilerini seç</h2>
      </div>

      <p class="muted tiny">Tabloda aşağı ve yana kaydırabilirsin. Önizlemede istemediğin öğrencileri çıkarabilirsin.</p>
      ${Cs(e.previewGrid,e.startCell,e.endCell,e.hasHeaderRow,e.includeBottomRows,{selectedRows:e.selectedRows,rowPickMode:e.rowPickMode,rangeAnchorRow:e.rangeAnchorRow})}

      <button
        type="button"
        class="btn wizard-primary-cta"
        data-action="wizard-next-step"
        ${s?"":"disabled"}
      >
        ${e.stagedBlocks.length>0?"Önizlemeye Geç":"Devam Et"}
      </button>
    </div>
  `}function bn(e,a){if(e.extrasPhase==="legacy"){const s=a.map(t=>{const r=e.legacyHistoryCols.has(t.colIndex);return`
          <button
            type="button"
            class="ios-segmented-btn ${r?"active":""}"
            style="border:1px solid ${r?"var(--accent)":"var(--line)"};padding:6px 10px"
            data-action="wizard-toggle-legacy-col"
            data-col="${t.colIndex}"
            aria-pressed="${r}"
          >
            ${f(t.headerLabel)}
          </button>
        `}).join("");return`
      <div class="stack wizard-focus-stage">
        ${Ce("legacy-import")}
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
    `}if(e.extrasPhase==="studentNo"){const s=a.filter(t=>t.samples.length>0);return`
      <div class="stack wizard-focus-stage">
        ${Ce("student-no")}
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
                ${hn(s,e.studentNoCol,"extras-studentNoCol")}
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
  `}function kn(e){const a=e.notebookName.trim()||"Yoklamalar Tablosu",s=[...e.stagedBlocks.map(o=>o.groupName),...e.fixedGroupName.trim()?[e.fixedGroupName.trim()]:[]],t=s.length>0?s:["İlk Yoklaman"],r=t.length,n=e.isBusy?"Kaydediliyor…":e.appendToNotebookId?`Hayır, Tabloya Ekle${r>1?` (${r})`:""}`:`Hayır, Tabloyu Oluştur${r>1?` (${r})`:""}`;return`
    <div class="stack wizard-focus-stage">
      <div class="mini-sheet-mockup" aria-hidden="true">
        <div class="mini-sheet-topbar mini-dimmed">
          ${ot}
          <span>${f(a)}</span>
        </div>
        <div class="mini-sheet-grid-hint mini-dimmed">
          <div class="mini-grid-bar" style="width:72%"></div>
          <div class="mini-grid-bar" style="width:54%"></div>
        </div>
        <div class="mini-sheet-tabs">
          <span class="mini-tab mini-dimmed">Öğrenci Özeti</span>
          ${t.map(o=>`<span class="mini-tab mini-dimmed">${f(o)}</span>`).join("")}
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
  `}function vn(e){return e.step===10?`
      <div class="stack wizard-focus-stage">
        ${Ce("source-sync")}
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
      ${Ce("sort-mode",e.sortMode)}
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
  `}function Nt(e){const a=e.shares.length?`<div class="stack" style="gap:6px">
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
        ${a}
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
  `}function St(){return`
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
  `}function wa(e){const a=e.fixedGroupName||e.notebookName||"Grup 1",s=e.startCell||{row:0,col:0},t=e.endCell||{row:Math.min(e.previewGrid.length-1,20),col:4},r=U(s,t),n=e.selectedRows.size>0?e.selectedRows:void 0,o=va(sa(e.previewGrid,r,e.hasHeaderRow,n),e.extraSources),i=e.startCell&&e.endCell?ya({grid:e.previewGrid,startCell:e.startCell,endCell:e.endCell,hasHeaderRow:e.hasHeaderRow,includeBottomRows:e.includeBottomRows,studentNoCol:e.studentNoCol,firstNameCol:e.firstNameCol,lastNameCol:e.nameMode==="split"?e.lastNameCol:void 0,labelCol:e.labelCol>=0?e.labelCol:void 0,groupCol:e.groupMode==="column"?e.groupCol:void 0,fixedGroupName:e.groupMode==="fixed"?a:void 0,excludedRowKeys:e.excludedRowKeys,selectedRows:n}):[],l=Se(i),c=e.stagedBlocks.reduce((m,y)=>m+y.items.length,0)+l.activeItems.length;let u=e.stagedBlocks.length+(l.activeItems.length>0?1:0);e.groupMode==="column"&&(u=new Set([...e.stagedBlocks.flatMap(y=>y.items.map(k=>k.groupName)),...l.activeItems.map(y=>y.groupName)]).size);const p=e.stagedBlocks.length?`<div class="row" style="gap:6px;flex-wrap:wrap">
        ${e.stagedBlocks.map(m=>`<span class="pill" style="color:var(--green)">✓ ${f(m.groupName)} · ${m.items.length} öğrenci</span>`).join("")}
      </div>`:"";return{cols:o,candidates:i,validation:l,totalStudents:c,attendanceCount:Math.max(1,u),stagedPillsHtml:p}}function wn(e){const{candidates:a,validation:s,totalStudents:t,stagedPillsHtml:r}=wa(e),n=e.fixedGroupName.trim()||e.notebookName.trim()||"Yoklama",o=a.filter(d=>d.excluded).length,i=`
    <p class="muted tiny">Tüm öğrencileri görmek için aşağı kaydırın; sütunlar için yana kaydırın.</p>
    <div tabindex="0" role="region" aria-label="Öğrenci önizlemesi" class="table-wrapper range-grid-wrapper">
      <table class="range-grid-table">
        <thead><tr><th scope="col">Öğrenci No</th><th scope="col">Ad Soyad</th><th scope="col">Etiket</th></tr></thead>
        <tbody>${s.activeItems.map(d=>`<tr><td>${e.studentNoCol>=0?f(d.studentNo||"—"):"—"}${s.emptyStudentNoRowKeys.has(d.rowKey)?' <span class="tiny">(Numara eksik)</span>':s.duplicateRowKeys.has(d.rowKey)?' <span class="tiny">(Numara tekrarlı)</span>':""}</td><td>${f(d.fullName)}</td><td>${f(d.label||"—")}</td></tr>`).join("")}</tbody>
      </table>
    </div>`,l=e.showExcludeList?`
      <div class="ios-review-list">
        ${a.map(d=>`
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
          <span class="pill tabular-nums">${t} öğrenci</span>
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
  `}function $n(e){let a="";return e.step===1?a=dn(e):e.step===2?a=yn(e):e.step===3||e.path==="choose"?a=nn(e):e.path==="pathB"?e.step===4?a=rn(e):e.step===5?a=on(e):a=Nt(e):e.step===5.5?a=un(e):e.step===4||e.step===5?a=gn(e):e.step>=6&&e.step<=8.5?a=pn(e):e.step===9?a=wn(e):e.step>=10&&e.step<=12?a=vn(e):e.step===13?a=bn(e,wa(e).cols):e.step===14?a=kn(e):a=Nt(e),`
    <section class="stack wizard-shell" aria-labelledby="wizTitle">
      ${ln(e)}
      ${e.errorMsg?`<div class="notice error" role="alert" aria-live="polite">${f(e.errorMsg)}</div>`:""}
      ${a}
    </section>
  `}let h=ga();function le(){return h}function it(e){if(h.tempConvertedSheetId&&e){const a=h.tempConvertedSheetId;h.tempConvertedSheetId="",Jt(e,a)}}function be(e){it(e),h=ga()}function K(){Qs(h)}async function $a(e,a){const s=a.getState().session.accessToken,t=h.tempConvertedSheetId||h.sourceFileId;if(!(!s||!t||!e)){h.isBusy=!0,h.errorMsg="",h.selectedTabName=e,await a.refresh();try{const r=await Oe(s,t,e,"A1:AZ2000");if(!r.length)throw new Error("Seçilen sayfa boş görünüyor.");h.previewGrid=r,h.usedSelectAll=!1,h.rowPickMode="range",h.rangeAnchorRow=null,h.selectedRows.clear(),h.startCell=null,h.endCell=null,h.hasHeaderRow=!1,h.excludedRowKeys.clear(),h.step=5}catch(r){h.errorMsg=r instanceof Error?r.message:"Sayfa okunamadı."}finally{h.isBusy=!1}}}async function Nn(e,a){const s=a.getState().session.accessToken;it(s),h.path="pathA",h.sourceFileId=e.id,h.sourceFileName=e.name,h.sourceMimeType=e.mimeType,h.errorMsg="",h.notebookName||(h.notebookName=e.name.replace(/\.xlsx$/i,"").replace(/^eYoklama\s*[—-]\s*/i,"")),h.isBusy=!0,await a.refresh();try{e.mimeType===jt&&(h.tempConvertedSheetId=await Wt(s,e.id,e.name));const t=h.tempConvertedSheetId||e.id,r=await He(s,t);if(!r.length)throw new Error("Seçilen dosyada görünür bir sayfa bulunamadı.");h.sourceTabs=r,r.length===1?await $a(r[0].title,a):(h.selectedTabName=r[0].title,h.isBusy=!1,h.step=4)}catch(t){h.isBusy=!1,h.errorMsg=t instanceof Error?t.message:"Dosya okunamadı."}}function lt(){const e=h.fixedGroupName||h.notebookName||"Grup 1";return!h.startCell||!h.endCell?[]:ya({grid:h.previewGrid,startCell:h.startCell,endCell:h.endCell,hasHeaderRow:h.hasHeaderRow,includeBottomRows:h.includeBottomRows,studentNoCol:h.studentNoCol,firstNameCol:h.firstNameCol,lastNameCol:h.nameMode==="split"?h.lastNameCol:void 0,labelCol:h.labelCol>=0?h.labelCol:void 0,groupCol:h.groupMode==="column"?h.groupCol:void 0,fixedGroupName:h.groupMode==="fixed"?e:void 0,excludedRowKeys:h.excludedRowKeys,selectedRows:h.selectedRows.size>0?h.selectedRows:void 0})}function Sn(){K(),h.errorMsg="";const e=lt(),a=Se(e);if(!a.isValid){h.errorMsg=a.errorMessage||"Geçerli öğrenci satırı bulunamadı.";return}const s=h.fixedGroupName||h.notebookName||`Yoklama ${h.stagedBlocks.length+1}`;h.stagedBlocks.push({id:`blk_${Date.now()}_${h.stagedBlocks.length}`,groupName:s,items:a.activeItems,groupMode:h.groupMode,generatedIds:h.studentNoCol<0,legacySessions:ka(h)}),Zs(h),h.fixedGroupName="",h.currentBlockGroupName="",h.usedSelectAll=!1,h.rowPickMode="range",h.rangeAnchorRow=null,h.selectedRows.clear(),h.startCell=null,h.endCell=null,h.excludedRowKeys.clear(),h.showExcludeList=!1,h.extrasPhase="ask",h.extrasExpanded=!1,h.importLegacyHistory=!1,h.legacyHistoryCols.clear(),h.step2Phase="name",h.step=2,w(`"${s}" eklendi. Sıradaki yoklamaya ad ver.`)}async function Cn(e){Js(h,K,lt)}async function In(e){K();const a=h.path==="pathA"?lt():[];await sn(h,e,a,()=>{it(e.getState().session.accessToken)})}function Tn(e,a,s){const t=s==="+"?"mark-present":s==="i"?"mark-excused":"mark-absent",r=s==="+"?"Var (+)":s==="i"?"İzinli (i)":"Yok (-)";return`
    <button
      type="button"
      class="student-tap-row ${t}"
      data-action="tap-student-mark"
      data-student-no="${f(e)}"
      aria-pressed="${s!=="-"}"
    >
      <div class="student-tap-info">
        <span class="student-no-badge">${f(e)}</span>
        <strong class="student-tap-name">${f(a)}</strong>
      </div>
      <span class="student-mark-pill ${t}" aria-label="${r}">
        ${s}
      </span>
    </button>
  `}function En(e){const{group:a,notebook:s,takeState:t}=e,r=s?s.canEdit:!0,n=s?.meta?.sortMode||"alfabetik",o=s?.meta?.courseTags||[],i=rt(a.students.filter(v=>v.status==="aktif"),n),l=t.searchQuery.trim().toLocaleLowerCase("tr-TR"),d=l?i.filter(v=>v.fullName.toLocaleLowerCase("tr-TR").includes(l)||v.studentNo.toLocaleLowerCase("tr-TR").includes(l)):i;let c=0,u=0,p=0;for(const v of i){const I=t.marksByStudentNo[v.studentNo]||"-";I==="+"?c++:I==="i"?p++:u++}const m=i.length>0&&c===i.length,y=_e().length,k=aa(t.dateTimeLocal||new Date),b=t.lastSavedRecordId?`
      <div class="notice success row between post-save-bar" role="status">
        <strong>Kaydedildi ✓</strong>
        <div class="row" style="gap:6px">
          <button
            type="button"
            class="btn small"
            data-action="copy-single-attendance"
            data-attendance-id="${f(t.lastSavedRecordId)}"
          >
            WhatsApp’a Kopyala
          </button>
          <button
            type="button"
            class="btn secondary small"
            data-action="download-single-pdf"
            data-attendance-id="${f(t.lastSavedRecordId)}"
          >
            PDF İndir
          </button>
        </div>
      </div>
    `:"",g=t.needsTokenRefresh?`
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
    `:"",N=p>0?`${c} Var, ${u} Yok, ${p} İzinli`:`${c} Var, ${u} Yok`;return`
    <section class="stack" style="gap:12px" aria-labelledby="takeGroupTitle">
      <div class="card stack" style="padding:12px 14px;gap:10px">
        <div class="row between">
          <div class="row" style="gap:10px">
            <button type="button" class="btn secondary small" data-action="close-take-attendance">
              ← Geri
            </button>
            <h2 id="takeGroupTitle" style="margin:0;font-size:1.15rem">${f(a.name)}</h2>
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
              ${t.courseName?f(t.courseName):"+ Ders/Not"}
            </button>
          </div>
        </div>

        ${t.showDatePicker?`<div class="field">
                <label for="takeDateTimeInput" class="tiny muted">Yoklama Tarihi ve Saati</label>
                <input
                  type="datetime-local"
                  id="takeDateTimeInput"
                  value="${f(t.dateTimeLocal)}"
                  style="min-height:40px;padding:7px 10px"
                />
              </div>`:""}

        ${t.showCourseInput?`<div class="field">
                <label for="takeCourseInput" class="tiny muted">Ders veya Kısa Not</label>
                <input
                  type="text"
                  id="takeCourseInput"
                  list="takeCourseTagsList"
                  value="${f(t.courseName)}"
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

        ${t.showSearchInput||t.searchQuery?`<search>
                <input
                  type="search"
                  id="takeStudentSearchInput"
                  name="takeStudentSearchInput"
                  value="${f(t.searchQuery)}"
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
        ${d.length?d.map(v=>Tn(v.studentNo,v.fullName,t.marksByStudentNo[v.studentNo]||"-")).join(""):'<div class="card"><p class="muted" style="margin:0">Öğrenci bulunamadı.</p></div>'}
      </div>

      ${r?`<div style="position:sticky;bottom:10px;z-index:20">
              <button
                type="button"
                class="btn wizard-primary-cta ${t.isSaving?"loading":""}"
                style="width:100%;box-shadow:var(--shadow)"
                data-action="submit-take-attendance"
                ${t.isSaving?"disabled":""}
              >
                ${t.isSaving?"Kaydediliyor...":`Yoklamayı Kaydet · ${N}`}
              </button>
            </div>`:`<div class="notice" role="status">
              Bu defterde <strong>Görüntüleyici (Salt-Okunur)</strong> yetkiniz bulunduğu için kayıt düğmesi gizlenmiştir. Raporları <strong>Çıktı Al</strong> sekmesinden indirebilirsiniz.
            </div>`}
    </section>
  `}async function Na(e,a,s,t){if(s.step!==5.5||!e.startsWith("wizard-extra-"))return!1;if(s.isBusy)return!0;const r=me(s),n=r.draft,o=t.getState().session.accessToken;s.errorMsg="";try{if(e==="wizard-extra-done")s.step=8.5;else if(e==="wizard-extra-same-file"){const i=s.sourceTabs.filter(l=>l.title!==s.selectedTabName&&!r.sources.some(d=>d.sourceFileId===s.sourceFileId&&d.tabName===l.title));if(!i.length)throw new Error("Bu dosyada seçilebilecek başka sayfa kalmadı.");Object.assign(n,re(),{fileId:s.sourceFileId,fileName:s.sourceFileName,mimeType:s.sourceMimeType,tabs:i,phase:"tabs"})}else if(e==="wizard-extra-pick"){s.isBusy=!0;const i=et(o,"select-source");await t.refresh();const l=await i;if(l){s.isBusy=!0,await t.refresh();const c=(await Me(o,l.id,l.mimeType,u=>He(o,u))).filter(u=>!(l.id===s.sourceFileId&&u.title===s.selectedTabName)&&!r.sources.some(p=>p.sourceFileId===l.id&&p.tabName===u.title));if(!c.length)throw new Error("Seçilen tabloda eklenebilecek başka görünür sayfa bulunamadı.");Object.assign(n,re(),{fileId:l.id,fileName:l.name,mimeType:l.mimeType,tabs:c,phase:"tabs"})}else s.step=8.5}else if(e==="wizard-extra-tab"&&a.tabTitle){if(!n.tabs.some(i=>i.title===a.tabTitle))throw new Error("Seçilen sayfa bulunamadı.");if(s.isBusy=!0,await t.refresh(),n.grid=await Me(o,n.fileId,n.mimeType,i=>Oe(o,i,a.tabTitle,"A1:AZ2000")),!n.grid.length)throw new Error("Seçilen sayfa boş.");n.tabName=a.tabTitle,n.startRow=null,n.endRow=null,n.hasHeader=!1,n.phase="rows"}else if(e==="wizard-extra-row"&&a.row!==void 0){const i=Number(a.row);if(!Number.isInteger(i)||i<0||i>=Math.min(n.grid.length,500))throw new Error("Geçerli bir satır seçin.");n.startRow===null||n.endRow!==null?(n.startRow=i,n.endRow=null,n.hasHeader=!1):n.endRow=i}else if(e==="wizard-extra-header")n.hasHeader=!n.hasHeader;else if(e==="wizard-extra-rows-next"&&n.startRow!==null&&n.endRow!==null)n.phase="primary-key";else if(e==="wizard-extra-primary-key"&&a.col!==void 0){const i=Number(a.col);if(!Number.isInteger(i)||i<0||i>=x*(r.sources.length+1))throw new Error("Geçerli bir sütun seçin.");n.primaryKeyCol=i,n.phase="additional-key"}else if(e==="wizard-extra-additional-key"&&a.col!==void 0&&n.startRow!==null&&n.endRow!==null){const i=Number(a.col);if(!Number.isInteger(i)||i<0||i>=x)throw new Error("Geçerli bir sütun seçin.");const l=Math.min(n.startRow,n.endRow),d={sourceFileId:n.fileId,sourceFileName:n.fileName,sourceMimeType:n.mimeType,tabName:n.tabName,startRow:l,endRow:Math.max(n.startRow,n.endRow),hasHeaderRow:n.hasHeader,primaryKeyCol:n.primaryKeyCol,additionalKeyCol:i,outputStartCol:x*(r.sources.length+1),primaryKeyHeader:s.hasHeaderRow&&s.startCell&&String(s.previewGrid[s.startCell.row]?.[n.primaryKeyCol]??"").trim()||void 0,columnHeaders:n.hasHeader?(n.grid[l]||[]).slice(0,x).map(p=>String(p??"").trim()):void 0},c=ba(s),u=oa(s.previewGrid,c,n.grid,d,s.hasHeaderRow?s.startCell?.row:void 0);if(u.problems.length)throw new Error(ia(u.problems));if(!("grid"in u)||!s.endCell)throw new Error("Seçilen aralık bulunamadı.");s.previewGrid=u.grid,s.endCell={...s.endCell,col:d.outputStartCol+x-1},r.sources.push(d),r.draft=re(),s.step=8.5}}catch(i){s.errorMsg=i instanceof Error?i.message:"Tablo okunamadı."}finally{s.isBusy=!1}return await t.refresh(),!0}function Rn(e){const a=me(e).draft;a.phase==="additional-key"?a.phase="primary-key":a.phase==="primary-key"?a.phase="rows":a.phase==="rows"?a.phase="tabs":(me(e).draft=re(),e.step=8.5)}function An(e){e.path==="pathA"&&e.step===5.5?Rn(e):e.path==="pathA"&&e.step===7&&e.nameMode==="split"&&e.namePickPhase==="last"?e.namePickPhase="first":e.path==="pathA"&&e.step===9?e.step=8.5:e.path==="pathA"&&e.step===8.5?e.step=8:e.path==="pathA"&&e.step===12?e.step=10:e.path==="pathA"&&e.step===14?e.step=12:e.path==="pathA"&&e.step===4&&e.stagedBlocks.length>0||e.path==="pathA"&&e.step===5&&e.stagedBlocks.length>0&&e.sourceTabs.length<=1?e.step=2:e.path==="pathA"&&e.step===5&&e.sourceTabs.length<=1?e.step=3:e.step===1&&e.step1Phase==="name"?e.step1Phase="intro":e.step===2&&e.stagedBlocks.length>0?e.step=14:e.step===2&&e.step2Phase==="name"&&e.stagedBlocks.length===0&&!e.appendToNotebookId?e.step2Phase="intro":e.step>1&&(e.step-=1)}async function Mn(e,a,s,t){if(e==="wizard-ready-start-add")return s.shareEmailDraft="",s.errorMsg="",s.readyPhase="email",await t.refresh(),!0;if(e==="wizard-ready-submit-email"){const n=((typeof document<"u"?document.getElementById("wizReadyShareEmail"):null)?.value??s.shareEmailDraft).trim();return!n||!n.includes("@")?(s.errorMsg="Geçerli bir Google e-posta adresi yaz.",await t.refresh(),!0):(s.errorMsg="",s.shareEmailDraft=n,s.readyPhase="role",await t.refresh(),!0)}if(e==="wizard-ready-pick-role"&&(a.role==="writer"||a.role==="reader"))return s.errorMsg="",s.shareRoleDraft=a.role,s.readyPhase="confirm",await t.refresh(),!0;if(e==="wizard-ready-confirm-add"){const r=s.shareEmailDraft.trim(),n=s.shareRoleDraft||"writer",o=s.createdNotebookId||t.getState().classes.activeNotebookId||"";if(!r||!r.includes("@")||!o)return s.errorMsg="Hoca eklemek için geçerli bilgi bulunamadı.",await t.refresh(),!0;s.isBusy=!0,s.errorMsg="",await t.refresh();try{await tt(t.getState().session.accessToken,o,r,n),s.shares.some(i=>i.email===r&&i.role===n)||s.shares.push({email:r,role:n}),s.shareEmailDraft="",s.readyPhase="another",w(`${r} eklendi.`)}catch(i){s.errorMsg=i instanceof Error?i.message:"Hoca eklenemedi."}finally{s.isBusy=!1}return await t.refresh(),!0}return e==="wizard-ready-back"?(s.errorMsg="",s.readyPhase==="confirm"?s.readyPhase="role":s.readyPhase==="role"?s.readyPhase="email":s.readyPhase==="email"&&(s.readyPhase=s.shares.length>0?"another":"ask"),await t.refresh(),!0):!1}async function Bn(e,a,s,t,r,n){if(e==="wizard-step1-ack")return t.step1Phase="name",await n.refresh(),!0;if(e==="wizard-step2-ack")return t.step2Phase="name",await n.refresh(),!0;if(e==="wizard-pick-source-link")return t.errorMsg="",t.keepSourceLink=a.val==="true",t.keepSourceLink&&t.appendToNotebookId?(t.errorMsg="Bu tabloya eklenen yoklama için bağlantı saklanamıyor. Tek seferlik aktarımı seç.",await n.refresh(),!0):t.keepSourceLink&&t.studentNoCol<0?(t.errorMsg="Bağlı bir listeyi güvenle güncellemek için öğrenci numarası seçmelisin. Geri dönebilir veya tek seferlik aktarabilirsin.",await n.refresh(),!0):(t.includeBottomRows=!1,t.step=12,await n.refresh(),!0);if(e==="wizard-pick-sort-next"&&(a.sort==="kaynak_sira"||a.sort==="alfabetik"||a.sort==="ogrenci_no"))return t.sortMode=a.sort,t.importLegacyHistory=!1,t.legacyHistoryCols.clear(),t.step=14,await n.refresh(),!0;if(e==="wizard-extras-skip")return t.step=14,await n.refresh(),!0;if(e==="wizard-extras-start")return t.extrasPhase="legacy",t.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-split-no")return t.groupMode="fixed",t.groupCol=-1,t.extrasPhase="legacy",t.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-split-expand")return t.extrasExpanded=!0,await n.refresh(),!0;if(e==="wizard-extras-legacy-no")return t.importLegacyHistory=!1,t.legacyHistoryCols.clear(),t.step=14,t.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-legacy-expand")return t.studentNoCol<0?(t.errorMsg="Eski yoklamaları aktarmak için geri dönüp öğrenci numarası sütunu seç.",await n.refresh(),!0):(t.importLegacyHistory=!0,t.extrasExpanded=!0,await n.refresh(),!0);if(e==="wizard-extras-legacy-next")return t.step=14,t.extrasExpanded=!1,await n.refresh(),!0;if(e==="wizard-extras-studentno-skip")return t.studentNoCol=-1,t.keepSourceLink?t.errorMsg="Numara olmadan kaynak bağlantısı güvenle güncellenemez. Geri dönüp bağlantıyı kapatabilirsin.":(t.errorMsg="",t.step=14),await n.refresh(),!0;if(e==="wizard-choose-name-mode"&&(a.mode==="single"||a.mode==="split"))return t.nameMode=a.mode,t.namePickPhase="first",t.step=7,await n.refresh(),!0;if(e==="wizard-pick-name-col"&&a.col!==void 0){const o=Number.parseInt(a.col,10);return t.nameMode==="single"?(t.firstNameCol=o,t.step=8):t.namePickPhase==="first"?(t.firstNameCol=o,t.namePickPhase="last"):(t.lastNameCol=o,t.step=8),await n.refresh(),!0}if(e==="wizard-pick-studentno-col"&&a.col!==void 0)return t.studentNoCol=Number.parseInt(a.col,10),t.step=8.5,await n.refresh(),!0;if(e==="wizard-initial-no-skip")return t.studentNoCol=-1,t.step=8.5,await n.refresh(),!0;if(e==="wizard-pick-label-col"&&a.col!==void 0)return t.labelCol=Number.parseInt(a.col,10),t.step=9,await n.refresh(),!0;if(e==="wizard-skip-label-col")return t.labelCol=-1,t.step=9,await n.refresh(),!0;if(e==="wizard-open-extra-same-file"){const o=me(t),i=t.sourceTabs.filter(l=>l.title!==t.selectedTabName&&!o.sources.some(d=>d.sourceFileId===t.sourceFileId&&d.tabName===l.title));return i.length?(t.errorMsg="",Object.assign(o.draft,re(),{fileId:t.sourceFileId,fileName:t.sourceFileName,mimeType:t.sourceMimeType,tabs:i,phase:"tabs"}),t.step=5.5,await n.refresh(),!0):(t.errorMsg="Bu dosyada seçilebilecek başka sayfa kalmadı.",await n.refresh(),!0)}if(e==="wizard-open-extra-other-file"){const o=me(t);return o.draft=re(),t.step=5.5,Na("wizard-extra-pick",{},t,n)}if(e==="wizard-toggle-bottom-rows")return r(),t.includeBottomRows=s.tagName==="INPUT"?s.checked:!t.includeBottomRows,await n.refresh(),!0;if((e==="wizard-pick-col"||e==="wizard-map-col")&&a.field){r();const o=a.col!==void 0?a.col:s.value,i=Number.parseInt(o,10);return a.field==="extras-groupCol"?(t.groupCol=i,t.groupMode=i>=0?"column":"fixed",t.extrasPhase="legacy",t.extrasExpanded=!1):a.field==="extras-studentNoCol"?(t.errorMsg="",t.studentNoCol=i,t.step=14):a.field==="studentNoCol"?t.studentNoCol=i:a.field==="firstNameCol"?t.firstNameCol=i:a.field==="lastNameCol"?t.lastNameCol=i:a.field==="labelCol"?t.labelCol=i:a.field==="groupCol"&&(t.groupCol=i,t.groupMode=i>=0?"column":"fixed"),await n.refresh(),!0}if(e==="wizard-set-name-mode"){const o=a.mode||s.value;return(o==="single"||o==="split")&&(t.nameMode=o,await n.refresh()),!0}if(e==="wizard-toggle-source-link")return r(),t.keepSourceLink=!t.keepSourceLink,await n.refresh(),!0;if(e==="wizard-toggle-split-groups")return r(),t.groupMode==="column"?(t.groupMode="fixed",t.groupCol=-1):(t.groupMode="column",t.groupCol<0&&(t.groupCol=0)),await n.refresh(),!0;if(e==="wizard-toggle-legacy-import")return r(),t.importLegacyHistory=!t.importLegacyHistory,await n.refresh(),!0;if(e==="wizard-toggle-legacy-col"&&a.col!==void 0){r();const o=Number.parseInt(a.col,10);return t.legacyHistoryCols.has(o)?t.legacyHistoryCols.delete(o):t.legacyHistoryCols.add(o),await n.refresh(),!0}if(e==="wizard-set-sort-mode"){r();const o=a.sort||s.value;return(o==="kaynak_sira"||o==="alfabetik"||o==="ogrenci_no")&&(t.sortMode=o,await n.refresh()),!0}return e==="wizard-toggle-exclude-panel"?(t.showExcludeList=!t.showExcludeList,await n.refresh(),!0):Mn(e,a,t,n)}const Je=e=>typeof document<"u"?document.getElementById(e):null;async function Ct(e,a,s,t){const r=le();if(e==="open-create-wizard")return be(t.getState().session.accessToken),le().isOpen=!0,t.navigate("classes"),await t.refresh(),!0;if(e==="open-add-attendance-to-notebook"){const n=t.getState(),o=n.classes.notebooks||[],i=a.fileId||n.classes.activeNotebookId||o[0]?.fileId||"",l=o.find(c=>c.fileId===i);if(!l?.ownedByMe)return!0;be(n.session.accessToken);const d=le();return d.isOpen=!0,d.appendToNotebookId=l.fileId,d.notebookName=l.name.replace(/^eYoklama\s*[—-]\s*/i,""),d.step2Phase="name",d.step=2,t.navigate("classes"),await t.refresh(),!0}if(e==="connect-shared-notebook")return await Ss(t),!0;if(e==="switch-active-notebook"){const n=a.fileId||s.value;return n&&await nt(n,t),!0}if(e==="toggle-star-group"&&a.yoklamaId){const n=new Set(t.getState().classes.starredIds||[]);n.has(a.yoklamaId)?n.delete(a.yoklamaId):n.add(a.yoklamaId);const o=Array.from(n);return Pa(o),t.setState({classes:{starredIds:o}}),await t.refresh(),!0}if(e==="wizard-close")return be(t.getState().session.accessToken),await t.refresh(),!0;if(e==="wizard-finish-start"){const n=(t.getState().classes.groups||[])[0];return be(t.getState().session.accessToken),n&&ua(n),await t.refresh(),!0}if(e==="wizard-share-created-now"){const o=Je("wizReadyShareEmail")?.value.trim()||"",i=r.shareRoleDraft||"writer",l=r.createdNotebookId||t.getState().classes.activeNotebookId||"";if(!o||!o.includes("@"))return w("Geçerli bir e-posta adresi girin."),!0;try{await tt(t.getState().session.accessToken,l,o,i),r.shares.push({email:o,role:i}),w(`${o} eklendi.`),await t.refresh()}catch(d){w(d instanceof Error?d.message:"Hoca eklenemedi.")}return!0}if(e==="wizard-choose-path"&&(a.path==="pathA"||a.path==="pathB"))return K(),r.path=a.path,r.step=4,r.errorMsg="",await t.refresh(),!0;if(e==="wizard-prev-step")return K(),r.errorMsg="",An(r),await t.refresh(),!0;if(e==="wizard-next-step")return await Cn(),await t.refresh(),!0;if(e==="wizard-submit-create")return await In(t),!0;if(e==="wizard-pick-source-sheet"){K();const n=t.getState().session.accessToken;try{const o=await et(n,"select-source");o&&await Nn(o,t)}catch(o){r.errorMsg=o instanceof Error?o.message:"Kaynak dosya seçilemedi."}return await t.refresh(),!0}if(e==="wizard-pick-another-tab")return K(),r.step=4,await t.refresh(),!0;if(e==="wizard-choose-tab"&&a.tabTitle)return await $a(a.tabTitle,t),await t.refresh(),!0;if(await Na(e,a,r,t)||await qs(e,a,r,K,t))return!0;if(e==="wizard-toggle-header-row")return r.hasHeaderRow=s.checked,await t.refresh(),!0;if(await Bn(e,a,s,r,K,t))return!0;if(e==="wizard-add-another-block")return Sn(),await t.refresh(),!0;if(e==="wizard-set-share-role"){const n=a.role||s.value;return(n==="writer"||n==="reader")&&(r.shareRoleDraft=n,await t.refresh()),!0}if(e==="wizard-add-shares"){K();const n=Je("wizShareEmailsInput");for(const o of Ws(n?.value||""))r.shares.some(i=>i.email===o)||r.shares.push({email:o,role:r.shareRoleDraft});return await t.refresh(),!0}if(e==="wizard-remove-share"&&a.email)return r.shares=r.shares.filter(n=>n.email!==a.email),await t.refresh(),!0;if(e==="wizard-toggle-exclude-row"&&a.rowKey)return r.excludedRowKeys.has(a.rowKey)?r.excludedRowKeys.delete(a.rowKey):r.excludedRowKeys.add(a.rowKey),await t.refresh(),!0;if(e==="wizard-paste-manual-students"){const n=Je("wizPasteStudentsText"),o=r.manualGroups.find(i=>i.id===r.activeManualGroupId)||r.manualGroups[0];return!o||!n?.value.trim()||(ha(n.value,101+o.students.length).forEach((i,l)=>{o.students.some(d=>d.studentNo===i.studentNo)||o.students.push({id:`stu_${Date.now()}_${l}`,studentNo:i.studentNo,fullName:i.fullName})}),await t.refresh()),!0}if(e==="wizard-remove-manual-student"&&a.studentId){const n=r.manualGroups.find(o=>o.id===r.activeManualGroupId)||r.manualGroups[0];return n&&(n.students=n.students.filter(o=>o.id!==a.studentId),await t.refresh()),!0}return!1}let Qe="";function xn(e,a){Qe=e.value;const s=e.selectionStart??e.value.length;a.refresh().then(()=>{const t=document.getElementById("classesGroupSearchInput");t&&(t.focus(),t.setSelectionRange(s,s))})}function It(e,a){const s=e.students.filter(t=>t.status==="aktif").length;return`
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
        class="icon-btn ghost ${a?"star-active":""}"
        data-action="toggle-star-group"
        data-yoklama-id="${f(e.yoklamaId)}"
        aria-label="${a?"Yıldızı Kaldır":"Yıldızla"}"
        title="${a?"Yıldızı Kaldır":"Yıldızla (★)"}"
      >
        ${a?"★":"☆"}
      </button>
    </article>
  `}let X=null;function Dn(e){X!==null&&(clearInterval(X),X=null);const a=e.querySelector("button[data-read-delay]");if(!a)return;const s=Number.parseInt(a.dataset.readDelay||"0",10);if(!Number.isFinite(s)||s<=0){a.disabled=!1;return}const t=(a.textContent||"Devam Et").trim(),r=Date.now()+s,n=()=>{const o=Math.ceil((r-Date.now())/1e3);o<=0?(a.textContent=t,a.disabled=!1,X!==null&&(clearInterval(X),X=null)):a.textContent=`${t} (${o})`};n(),X=setInterval(n,250)}function Gn(e){const a=document.getElementById("classesPage");if(!a)return;const s=le();if(s.isOpen){const v=a.querySelector(".range-grid-wrapper"),I=v?v.scrollTop:0,E=v?v.scrollLeft:0;a.innerHTML=$n(s),Dn(a);const A=a.querySelector(".range-grid-wrapper");A&&(I>0||E>0)&&(A.scrollTop=I,A.scrollLeft=E);return}if(ee().isOpen){a.innerHTML=Ds(e);return}const r=e.getState().classes,n=r.notebooks||[],o=r.activeNotebookId||n[0]?.fileId||"",i=n.find(v=>v.fileId===o),l=r.groups||[],d=new Set(r.starredIds||[]),c=te();if(c.isOpen){const v=l.find(I=>I.yoklamaId===c.yoklamaId);if(v){a.innerHTML=En({group:v,notebook:i,takeState:c});return}}if(r.isLoading){a.innerHTML='<div class="card stack"><p>Yoklamalar hazırlanıyor...</p><progress aria-label="Yükleniyor"></progress></div>';return}if(r.loadError){a.innerHTML=`
      <div class="stack" style="gap:16px">
        <div class="card stack" role="alert">
          <h2 class="section-title" style="margin:0">Bağlantı Sorunu</h2>
          <p class="muted" style="margin:0">${f(r.loadError)}</p>
        </div>
        ${St()}
      </div>
    `;return}if(!n.length){a.innerHTML=`
      <div class="stack" style="gap:18px;padding-top:10px">
        <div class="stack" style="gap:4px">
          <h2 style="margin:0;font-size:1.35rem;letter-spacing:-0.03em">Hoş Geldiniz</h2>
          <p class="muted tiny" style="margin:0">Yoklama almaya başlamak için bir seçenek belirleyin.</p>
        </div>
        ${St()}
      </div>
    `;return}const u=Qe.trim().toLocaleLowerCase("tr-TR"),p=u?l.filter(v=>v.name.toLocaleLowerCase("tr-TR").includes(u)):l,m=p.filter(v=>d.has(v.yoklamaId)),y=p.filter(v=>!d.has(v.yoklamaId)),k=(i?.name||"Yoklamalar").replace(/^eYoklama\s*[—-]\s*/i,""),b=n.length>1?`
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
          value="${f(Qe)}"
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
        ${m.map(v=>It(v,!0)).join("")}
      </section>
    `:"",N=y.length?`
      <section class="stack" style="gap:8px">
        ${m.length?'<span class="tiny muted" style="font-weight:750">Tüm Sınıflar</span>':""}
        ${y.map(v=>It(v,!1)).join("")}
      </section>
    `:m.length?"":'<div class="card stack"><p class="muted" style="margin:0">Sınıf bulunamadı.</p></div>';a.innerHTML=`
    <div class="stack" style="gap:16px">
      ${b}
      ${g}
      ${$}
      ${N}
    </div>
  `}function P(e){const a=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(e)),s=t=>a.find(r=>r.type===t)?.value||"";return`${s("year")}-${s("month")}-${s("day")}`}function Tr(e){const a=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit"}).formatToParts(new Date(e)),s=a.find(r=>r.type==="day")?.value||"",t=a.find(r=>r.type==="month")?.value||"";return`${s}
${t}`}function Ye(e){const a=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit"}).formatToParts(new Date(e)),s=a.find(r=>r.type==="day")?.value||"",t=a.find(r=>r.type==="month")?.value||"";return`${s}.${t}`}function Ln(e){const a=new Intl.DateTimeFormat("tr-TR",{day:"2-digit",month:"2-digit",year:"2-digit",timeZone:"Europe/Istanbul"}).formatToParts(new Date(e)),s=a.find(n=>n.type==="day")?.value||"",t=a.find(n=>n.type==="month")?.value||"",r=a.find(n=>n.type==="year")?.value||"";return`${s}.${t}.${r}`}function Pn(e){return new Intl.DateTimeFormat("tr-TR",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Istanbul"}).format(new Date(e))}function Sa(e){const[a,s,t]=String(e).split("-").map(Number);return!a||!s||!t?e:new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date(Date.UTC(a,s-1,t,9,0,0)))}function De(e){const a=new Date(e),s=(a.getDay()+6)%7,t=new Date(a);t.setDate(a.getDate()-s);const r=new Date(t);r.setDate(t.getDate()+6);const n=P(t.toISOString()),o=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"short"}).format(t),i=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"short",year:"numeric"}).format(r),l=Math.min(5,Math.max(1,Math.ceil(t.getDate()/7)));return{key:`week-${n}`,label:`${o} – ${i} (${l}. Hafta)`}}function Ge(e){const a=new Date(e),s=a.getFullYear(),t=a.getMonth()+1,r=`${s}-${String(t).padStart(2,"0")}`,n=new Intl.DateTimeFormat("tr-TR",{month:"long",year:"numeric"}).format(a);return{key:`month-${r}`,label:n}}function Ee(e){if(!e)return"Ders";let a=e.replace(/^[\s\-–—_]+/,"").trim();return a=a.replace(/([A-ZÇĞİÖŞÜa-zçğıöşü]+)\s*(\d+)/gi,"$1 $2"),a=a.replace(/\s+/g," ").trim(),a||"Ders"}function Ca(e){return String(e||"yoklama").trim().replace(/[\\/:*?"<>|]+/g,"-").replace(/\s+/g,"-")}function Er(e){return e?e.trim().split(/\s+/).map(a=>a?a.charAt(0).toLocaleUpperCase("tr-TR")+a.slice(1).toLocaleLowerCase("tr-TR"):"").join(" "):""}function Rr(e,a,s){const t=(e||"").normalize("NFC").replace(/[\u00a0\u180e\u2000-\u200b\u202f\u205f\u3000\ufeff]/g," ").replace(/\s+/g," ").trim().toLocaleUpperCase("tr-TR"),r=(a||"").normalize("NFC").replace(/[\u00a0\u180e\u2000-\u200b\u202f\u205f\u3000\ufeff]/g," ").replace(/\s+/g," ").trim().toLocaleUpperCase("tr-TR");let n=`${t} ${r}`.trim().replace(/\s+/g," ");return n=n.replace(/\bMAHMUD\b/gi,"MAHMUT").replace(/\bMEHMED\b/gi,"MEHMET"),n}function _n(e,a,s){const t=new Map;e.filter(n=>!n.archivedAt||s).forEach(n=>{const o=!!n.archivedAt;let i="";a==="week"?i=De(n.takenAt).key:a==="month"?i=Ge(n.takenAt).key:i=P(n.takenAt);const l=`${n.listId||Ee(n.listName)}|${i}|${o?"a":"n"}`;t.has(l)||t.set(l,{rawKey:l,archived:o,items:[]}),t.get(l).items.push(n)});const r=[...t.values()];return r.forEach(n=>n.items.sort((o,i)=>new Date(o.takenAt).getTime()-new Date(i.takenAt).getTime())),r.sort((n,o)=>{const i=n.items[n.items.length-1],l=o.items[o.items.length-1];return!i||!l?0:new Date(l.takenAt).getTime()-new Date(i.takenAt).getTime()}),r}function dt(e,a,s){const t=e[a];if(!t||!t.items.length)return null;const r=Math.min(s[t.rawKey]||0,t.items.length-1);s[t.rawKey]=Math.max(0,r);const n=t.items[r];return n?{group:t,index:r,item:n}:null}function Hn(e){return e==="day"?"week":e==="week"?"month":"day"}const On="modulepreload",Kn=function(e){return"/"+e},Tt={},R=function(a,s,t){let r=Promise.resolve();if(s&&s.length>0){let o=function(d){return Promise.all(d.map(c=>Promise.resolve(c).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};document.getElementsByTagName("link");const i=document.querySelector("meta[property=csp-nonce]"),l=i?.nonce||i?.getAttribute("nonce");r=o(s.map(d=>{if(d=Kn(d),d in Tt)return;Tt[d]=!0;const c=d.endsWith(".css"),u=c?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${d}"]${u}`))return;const p=document.createElement("link");if(p.rel=c?"stylesheet":On,c||(p.as="script"),p.crossOrigin="",p.href=d,l&&p.setAttribute("nonce",l),document.head.appendChild(p),c)return new Promise((m,y)=>{p.addEventListener("load",m),p.addEventListener("error",()=>y(new Error(`Unable to preload CSS for ${d}`)))})}))}function n(o){const i=new Event("vite:preloadError",{cancelable:!0});if(i.payload=o,window.dispatchEvent(i),!i.defaultPrevented)throw o}return r.then(o=>{for(const i of o||[])i.status==="rejected"&&n(i.reason);return a().catch(n)})};let ke=!1;const q=new Set;function ct(){return ke}function Yn(){return ke=!ke,ke||q.clear(),ke}function Ie(e){return e.length?e.every(a=>q.has(a.id)):!1}function Fn(e){return Ie(e)?(e.forEach(s=>q.delete(s.id)),!1):(e.forEach(s=>q.add(s.id)),!0)}function zn(e){return Ie(e)?(e.forEach(s=>q.delete(s.id)),!1):(e.forEach(s=>q.add(s.id)),!0)}function Un(e){return e.filter(a=>q.has(a.id))}function Ia(){return q.size}async function jn(e,a){const s=a.getState(),t=Un(s.history.records);if(!t.length){w("Lütfen en az bir yoklama seçin.");return}const r=`Toplu Yoklama (${t.length} Ders)`;if(e==="pdf"){const{downloadMasterRangePdf:n}=await R(async()=>{const{downloadMasterRangePdf:o}=await import("./pdf-master-BllJqcbs.js");return{downloadMasterRangePdf:o}},[]);await n(t,r,a)}else if(e==="blank-pdf"){const{downloadMasterBlankPdf:n}=await R(async()=>{const{downloadMasterBlankPdf:o}=await import("./pdf-backup-Hr5_MAaq.js");return{downloadMasterBlankPdf:o}},[]);await n(t,r,a)}else if(e==="csv"){const{downloadAttendanceCsv:n}=await R(async()=>{const{downloadAttendanceCsv:o}=await Promise.resolve().then(()=>Rt);return{downloadAttendanceCsv:o}},void 0);await n(t,r,a)}else if(e==="word"){const{downloadAttendanceWord:n}=await R(async()=>{const{downloadAttendanceWord:o}=await Promise.resolve().then(()=>Rt);return{downloadAttendanceWord:o}},void 0);await n(t,r,a)}}function Vn(e,a){return`<strong>${f(e.listName)}${a.archived?'<span class="archive-tag">ARŞİV</span>':""}</strong>
    <div class="history-card-meta">
      <span class="history-card-date">${Ln(e.takenAt)}</span>
      <div class="history-card-times">
        ${a.items.map(s=>`<span class="history-time-badge">${Pn(s.takenAt)}</span>`).join("")}
      </div>
      <span class="history-card-teacher">${f(e.takenByName)}</span>
    </div>`}function qn(e,a,s,t){const r=t?`<label class="history-check-wrap" title="${f(a)} grubunu seç / kaldır" style="margin:0;cursor:pointer">
        <input type="checkbox" class="history-checkbox bucket-checkbox" data-action="toggle-bucket-select" data-bucket-key="${f(e)}" ${s?"checked":""} />
      </label>`:"";return`<div class="history-day" id="dayHeader-${f(e)}">
    <div class="history-day-line">
      ${r}
      <span class="history-day-label">${f(a)}</span>
    </div>
  </div>`}function Wn(e,a,s){const t=s.getState(),r=ct();let n="";const o=new Map;return r&&e.forEach(i=>{const l=i.items[0];if(!l)return;let d="";t.history.groupingMode==="day"?d=P(l.takenAt):t.history.groupingMode==="week"?d=De(l.takenAt).key:d=Ge(l.takenAt).key,o.has(d)||o.set(d,[]),o.get(d).push(...i.items)}),e.map((i,l)=>{const d=`g${l}`;a[d]=i;const u=dt(a,d,t.history.groupIndex)?.item||i.items[0];if(!u)return"";let p="",m="";if(t.history.groupingMode==="day"){const N=P(u.takenAt);p=N,m=Sa(N)}else if(t.history.groupingMode==="week"){const N=De(u.takenAt);p=N.key,m=N.label}else{const N=Ge(u.takenAt);p=N.key,m=N.label}const y=o.get(p)||[],k=r&&Ie(y),b=r&&Ie(i.items),g=p!==n?qn(p,m,k,r):"";n=p;const $=r?`<label class="history-check-wrap" title="Bu dersi seç" style="margin:0;cursor:pointer" data-action="prevent-summary">
            <input type="checkbox" class="history-checkbox card-checkbox" data-action="toggle-card-select" data-group-key="${d}" ${b?"checked":""} />
          </label>`:"";return`${g}<details id="historyCard-${d}" class="history-item ${b?"selected":""}" data-action="toggle-history-group" data-group-key="${d}">
        <summary>
          <div class="history-summary">
            ${$}
            <div id="historyInfo-${d}" style="flex:1;min-width:0">${Vn(u,i)}</div>
            <div class="history-summary-actions">
              <span class="history-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
              </span>
            </div>
          </div>
        </summary>
        <div id="historyBody-${d}" class="history-body"><div class="muted tiny">Yükleniyor…</div></div>
      </details>`}).join("")}function Jn(){const e=Ia();return`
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
  `}function Et(){if(typeof document>"u")return;const e=Ia(),a=document.getElementById("historyFabWrap");if(a)if(e===0)a.classList.add("hidden"),document.getElementById("historyFabMenu")?.classList.add("hidden");else{a.classList.remove("hidden");const s=a.querySelector(".history-fab-badge");s&&(s.textContent=String(e));const t=document.getElementById("historyFabBtn");t&&(t.setAttribute("title",`Seçilen ${e} yoklamayı indir`),t.setAttribute("aria-label",`Seçilen ${e} yoklamayı indir`))}}function Ta(e,a){const s=URL.createObjectURL(e),t=document.createElement("a");t.href=s,t.download=a,document.body.appendChild(t),t.click(),document.body.removeChild(t),setTimeout(()=>URL.revokeObjectURL(s),2e3)}async function Ea(e,a){const t={...a.getState().history.sessionDetailsCache},r=[];for(const n of e){let o=t[n.id];!o&&n.entries&&(o={attendance:n,entries:n.entries},t[n.id]=o),o&&r.push(o)}return a.setState({history:{sessionDetailsCache:t}}),r}async function fe(e,a,s){try{const t=await Ea(e,s);if(!t.length){w("İndirilecek yoklama verisi bulunamadı.");return}const r=new Map;t.forEach(c=>{c.entries.forEach(u=>{const p=u.studentId||`${u.firstName}|${u.lastName}`;r.has(p)||r.set(p,`${u.firstName} ${u.lastName}`.trim())})});const n=[...r.entries()].sort((c,u)=>c[1].localeCompare(u[1],"tr")),o=["Öğrenci Adı Soyadı",...t.map((c,u)=>`${Ee(c.attendance.listName)} (${Ye(c.attendance.takenAt)}${t.length>1?` - ${u+1}`:""})`)],i=n.map(([c,u])=>{const p=t.map(m=>{const y=m.entries.find(k=>(k.studentId||`${k.firstName}|${k.lastName}`)===c);return y?y.status==="present"?"+":y.status==="excused"?"i":"-":""});return[u,...p].map(m=>`"${(m||"").replace(/"/g,'""')}"`).join(";")}),l="\uFEFF"+[o.map(c=>`"${c.replace(/"/g,'""')}"`).join(";"),...i].join(`\r
`),d=new Blob([l],{type:"text/csv;charset=utf-8;"});Ta(d,`yoklama-${Ca(a)}.csv`),w("CSV (Excel) dosyası indirildi.")}catch(t){w(t.message||"CSV oluşturulamadı.")}}async function ye(e,a,s){try{const t=await Ea(e,s);if(!t.length){w("İndirilecek yoklama verisi bulunamadı.");return}const r=new Map;t.forEach(c=>{c.entries.forEach(u=>{const p=u.studentId||`${u.firstName}|${u.lastName}`;r.has(p)||r.set(p,`${u.firstName} ${u.lastName}`.trim())})});const n=[...r.entries()].sort((c,u)=>c[1].localeCompare(u[1],"tr")),o=t.map(c=>`<th style="border:1px solid #999;padding:6px;background:#f0f0f0;font-size:11px;text-align:center">${Ee(c.attendance.listName)}<br><span style="font-weight:normal;font-size:10px">${Ye(c.attendance.takenAt)}</span></th>`).join(""),i=n.map((c,u)=>{const p=t.map(m=>{const y=m.entries.find(g=>(g.studentId||`${g.firstName}|${g.lastName}`)===c[0]);if(!y)return'<td style="border:1px solid #ccc;text-align:center;color:#888">-</td>';const k=y.status==="present"?"+":y.status==="excused"?"i":"-";return`<td style="border:1px solid #ccc;text-align:center;font-weight:bold;color:${y.status==="present"?"#15803d":y.status==="excused"?"#b45309":"#b91c1c"}">${k}</td>`}).join("");return`<tr>
          <td style="border:1px solid #ccc;padding:5px 8px;font-size:11px">${u+1}. ${c[1]}</td>
          ${p}
        </tr>`}).join(""),l=`<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${a}</title>
        <style>
          body { font-family: Calibri, Arial, sans-serif; }
          table { border-collapse: collapse; width: 100%; margin-top: 12px; }
          h2 { margin: 0; font-size: 16px; }
          p { margin: 4px 0 12px; color: #555; font-size: 11px; }
        </style>
      </head>
      <body>
        <h2>${a}</h2>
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
    </html>`,d=new Blob(["\uFEFF"+l],{type:"application/msword"});Ta(d,`yoklama-${Ca(a)}.doc`),w("Word (.doc) dosyası indirildi.")}catch(t){w(t.message||"Word dosyası oluşturulamadı.")}}const Rt=Object.freeze(Object.defineProperty({__proto__:null,downloadAttendanceCsv:fe,downloadAttendanceWord:ye},Symbol.toStringTag,{value:"Module"}));let B={datePreset:"all",customStart:"",customEnd:"",selectedGroupId:"all"};function Ra(e,a=B,s=new Date){const t=P(s.toISOString()),r=new Date(s),n=(s.getDay()+6)%7;r.setDate(s.getDate()-n),r.setHours(0,0,0,0);const o=P(r.toISOString()),i=t.slice(0,7);return e.filter(l=>{if(a.selectedGroupId!=="all"&&l.listId!==a.selectedGroupId)return!1;const d=P(l.takenAt);return a.datePreset==="today"?d===t:a.datePreset==="week"?d>=o&&d<=t:a.datePreset==="month"?d.startsWith(i):!(a.datePreset==="custom"&&(a.customStart&&d<a.customStart||a.customEnd&&d>a.customEnd))})}function Zn(e,a){const t=e.getState().classes.lists||[];return`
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
            ${t.map(n=>`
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
            <span class="muted tiny">Seçili dönemin tam yoklama tablosu (${a} ders)</span>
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
  `}async function Qn(e,a){if(!e.length){w("Kopyalanacak yoklama kaydı bulunamadı.");return}const s=a.getState().history.sessionDetailsCache,t=[];for(const r of e.slice(0,15)){const n=s[r.id]?.entries||r.entries||[],o=n.filter(d=>d.status==="absent"),i=n.filter(d=>d.status==="excused"),l=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(new Date(r.takenAt));t.push(`${r.listName} · ${l}`),!o.length&&!i.length?t.push("+"):(o.forEach(d=>t.push(`- ${d.firstName} ${d.lastName}`.trim())),i.forEach(d=>t.push(`i ${d.firstName} ${d.lastName}`.trim()))),t.push("")}typeof navigator<"u"&&navigator.clipboard&&await navigator.clipboard.writeText(t.join(`
`).trim()),w(`${e.length} yoklama WhatsApp için kopyalandı.`)}async function At(e,a,s,t){if(e==="history-set-date-preset"&&a.preset)return B.datePreset=a.preset,await t.refresh(),!0;if(e==="history-set-custom-date"&&a.bound){const r=s.value;return a.bound==="start"?B.customStart=r:B.customEnd=r,await t.refresh(),!0}if(e==="history-set-group-pill"&&a.groupId)return B.selectedGroupId=a.groupId,await t.refresh(),!0;if(e==="history-set-group-filter")return B.selectedGroupId=s.value||"all",await t.refresh(),!0;if(e==="history-quick-export"&&a.format){const r=t.getState(),n=r.history.records.filter(d=>!d.archivedAt||r.history.showArchived),o=Ra(n),i=a.format;if(i==="blank-pdf"){if(B.selectedGroupId!=="all"){const c=r.classes.lists.find(u=>u.id===B.selectedGroupId);if(c){const{downloadClassBlankPdf:u}=await R(async()=>{const{downloadClassBlankPdf:p}=await import("./pdf-backup-Hr5_MAaq.js");return{downloadClassBlankPdf:p}},[]);return await u(c),!0}}if(!o.length&&r.classes.lists.length>0){const{downloadClassBlankPdf:c}=await R(async()=>{const{downloadClassBlankPdf:u}=await import("./pdf-backup-Hr5_MAaq.js");return{downloadClassBlankPdf:u}},[]);return await c(r.classes.lists[0]),!0}const{downloadMasterBlankPdf:d}=await R(async()=>{const{downloadMasterBlankPdf:c}=await import("./pdf-backup-Hr5_MAaq.js");return{downloadMasterBlankPdf:c}},[]);return await d(o,"Yedek-Yoklama",t),!0}if(!o.length)return w("Seçili filtrede indirilecek yoklama kaydı bulunamadı."),!0;if(i==="class-pdf"){const d=B.selectedGroupId!=="all"?B.selectedGroupId:o[0]?.listId||"",{downloadAllClassPdf:c}=await R(async()=>{const{downloadAllClassPdf:u}=await import("./pdf-class-Dv7yTGFn.js");return{downloadAllClassPdf:u}},[]);return await c(d,t),!0}if(i==="day-pdf"){const d=P(o[0].takenAt),{downloadDayPdf:c}=await R(async()=>{const{downloadDayPdf:u}=await import("./pdf-day-CPJzmYD-.js");return{downloadDayPdf:u}},__vite__mapDeps([0,1]));return await c(d,t),!0}const l=B.datePreset==="today"?"Bugün":"Genel-Cizelge";if(i==="pdf"){const{downloadMasterRangePdf:d}=await R(async()=>{const{downloadMasterRangePdf:c}=await import("./pdf-master-BllJqcbs.js");return{downloadMasterRangePdf:c}},[]);await d(o,l,t)}else i==="csv"?await fe(o,l,t):i==="word"?await ye(o,l,t):i==="whatsapp"&&await Qn(o,t);return!0}return!1}const ut=e=>typeof document<"u"?document.getElementById(e):null,ae={};function Xn(e){const a=e.getState(),s=Ra(a.history.records),t=_n(s,a.history.groupingMode,a.history.showArchived);Object.keys(ae).forEach(c=>delete ae[c]),e._historyGroupCache=ae;const r=a.history.groupingMode==="day"?"☀️":a.history.groupingMode==="week"?"📅":"🌙",n=a.history.groupingMode==="day"?"Günlük Görünüm (Haftalık için tıklayın)":a.history.groupingMode==="week"?"Haftalık Görünüm (Aylık için tıklayın)":"Aylık Görünüm (Günlük için tıklayın)",o=Wn(t,ae,e),i=ct(),l=(a.classes.notebooks||[]).find(c=>c.fileId===a.classes.activeNotebookId);return`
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
            ${a.history.showArchived?"Arşivi gizle":"Arşivi göster"}
          </span>
        </div>
      </div>
      ${Zn(e,s.length)}
      <div class="history">${o||'<div class="card" style="text-align:center;padding:32px 16px"><p class="muted" style="margin-bottom:4px">Seçili filtrede kaydedilmiş yoklama oturumu bulunmuyor.</p><p class="muted tiny">Yoklamalar sekmesinden bir gruba dokunup yoklama kaydedebilirsiniz.</p></div>'}</div>
      ${Jn()}
    </div>
  `}function er(e){const a=Xn(e),s=ut("historyPage");s&&(s.innerHTML=a)}async function tr(e,a){const s=ae[e];if(!s||!ut(`historyBody-${e}`))return;const n={...a.getState().history.sessionDetailsCache};let o=!1;for(const i of s.items)!n[i.id]&&i.entries&&(n[i.id]={attendance:i,entries:i.entries},o=!0);o&&a.setState({history:{sessionDetailsCache:n}}),ar(e,a)}function ar(e,a){const s=ae[e];if(!s)return;const t=ut(`historyBody-${e}`);if(!t)return;const r=a.getState(),n=new Map;s.items.forEach(l=>{const d=r.history.sessionDetailsCache[l.id];d&&d.entries.forEach(c=>{const u=c.studentId||`${c.firstName}|${c.lastName}`;n.has(u)||n.set(u,{id:c.studentId,key:u,firstName:c.firstName,lastName:c.lastName})})});const o=[...n.values()].sort((l,d)=>`${l.firstName} ${l.lastName}`.localeCompare(`${d.firstName} ${d.lastName}`,"tr")),i=ct();t.innerHTML=`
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
    </div>`}async function sr(e,a,s){const t=a.getState();try{let r=t.history.sessionDetailsCache[e];const n=t.history.records.find(b=>b.id===e);if(!r&&n?.entries&&(r={attendance:n,entries:n.entries},a.setState({history:{sessionDetailsCache:{...t.history.sessionDetailsCache,[e]:r}}})),!r)throw new Error("Yoklama kaydı bulunamadı.");const o=n?P(n.takenAt):"",i=t.history.records.filter(b=>b.listId===r.attendance.listId&&P(b.takenAt)===o&&!b.archivedAt).sort((b,g)=>new Date(b.takenAt).getTime()-new Date(g.takenAt).getTime()),l=i.findIndex(b=>b.id===e),d=i.length>1?` (${l+1}/${i.length})`:"",c=new Date(r.attendance.takenAt),u=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(c),p=[...r.entries].sort((b,g)=>`${b.firstName} ${b.lastName}`.localeCompare(`${g.firstName} ${g.lastName}`,"tr")),m=p.filter(b=>b.status==="absent"),y=p.filter(b=>b.status==="excused");let k=`${r.attendance.listName} · ${u}${d}
`;if(!m.length&&!y.length)k+=`
+`;else{const b=[];m.forEach(g=>b.push(`- ${g.firstName} ${g.lastName}`)),y.forEach(g=>b.push(`i ${g.firstName} ${g.lastName}`)),k+=`
`+b.join(`
`)}typeof navigator<"u"&&navigator.clipboard&&await navigator.clipboard.writeText(k),s&&(s.classList.add("copied"),setTimeout(()=>s.classList.remove("copied"),650)),w("Yoklama kopyalandı.")}catch(r){w(r.message||"Kopyalanamadı.")}}async function nr(e,a,s){const t=a.getState(),r=a._historyGroupCache?.[e];if(!(!r||!r.items.length))try{const n={...t.history.sessionDetailsCache};for(const p of r.items)!n[p.id]&&p.entries&&(n[p.id]={attendance:p,entries:p.entries});a.setState({history:{sessionDetailsCache:n}});const o=r.items[0],i=o?n[o.id]:void 0;if(!i)return;const l=new Date(i.attendance.takenAt),d=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric"}).format(l),c=r.items.length;let u=`${i.attendance.listName} · ${d}`;if(c===1){const p=r.items[0],m=p?n[p.id]:void 0;if(!m)return;const y=[...m.entries].sort((g,$)=>`${g.firstName} ${g.lastName}`.localeCompare(`${$.firstName} ${$.lastName}`,"tr")),k=y.filter(g=>g.status==="absent"),b=y.filter(g=>g.status==="excused");if(!k.length&&!b.length)u+=`

+`;else{const g=[];k.forEach($=>g.push(`- ${$.firstName} ${$.lastName}`)),b.forEach($=>g.push(`i ${$.firstName} ${$.lastName}`)),u+=`

`+g.join(`
`)}}else r.items.forEach((p,m)=>{const y=n[p.id];if(!y)return;const k=[...y.entries].sort(($,N)=>`${$.firstName} ${$.lastName}`.localeCompare(`${N.firstName} ${N.lastName}`,"tr")),b=k.filter($=>$.status==="absent"),g=k.filter($=>$.status==="excused");if(u+=`

${m+1}. Ders:`,!b.length&&!g.length)u+=`
+`;else{const $=[];b.forEach(N=>$.push(`- ${N.firstName} ${N.lastName}`)),g.forEach(N=>$.push(`i ${N.firstName} ${N.lastName}`)),u+=`
`+$.join(`
`)}});typeof navigator<"u"&&navigator.clipboard&&await navigator.clipboard.writeText(u),s&&(s.classList.add("copied"),setTimeout(()=>s.classList.remove("copied"),650)),w("Tüm yoklamalar kopyalandı.")}catch(n){w(n.message||"Kopyalanamadı.")}}let he=null;async function rr(){const e=typeof window<"u"?window:{};if(e.pdfMake&&typeof e.pdfMake.createPdf=="function")return e.pdfMake;if(he&&typeof he.createPdf=="function")return typeof window<"u"&&(window.pdfMake=he),he;try{const[a,s]=await Promise.all([R(()=>import("./pdfmake-BlyLMsDL.js").then(o=>o.p),__vite__mapDeps([2,3])),R(()=>import("./vfs_fonts-B_0d9rms.js").then(o=>o.v),__vite__mapDeps([4,3]))]),t=a.default||a,r=s.default||s,n=r?.pdfMake?.vfs||r?.vfs||r;return n&&(t.vfs=n),he=t,typeof window<"u"&&(window.pdfMake=t),t}catch(a){throw console.error("[eYoklama] Error loading pdfMake module:",a),new Error("PDF modülü yüklenemedi.")}}let de=null,se=null;const or=3500;function Ae(e){de&&(clearTimeout(de),de=null);const a=e||se;a&&typeof document<"u"&&document.getElementById(a)?.classList.add("hidden"),(!e||e===se)&&(se=null)}function ir(e,a=or){if(typeof document>"u")return;const s=document.getElementById(e);if(!s)return;se&&se!==e&&Ae(se),s.classList.contains("hidden")?(s.classList.remove("hidden"),se=e,de&&clearTimeout(de),de=setTimeout(()=>{Ae(e)},a)):Ae(e)}async function Mt(e,a,s,t){const r=dt(s,e,t.getState().history.groupIndex);if(!r||!r.group.items.length||!r.group.items[0]){w("İndirilecek yoklama kaydı bulunamadı.");return}const n=r.group.items,o=n[0];if(!o){w("İndirilecek yoklama kaydı bulunamadı.");return}const i=Ee(o.listName),l=Ye(o.takenAt),d=`${i} - ${l}`;if(a==="pdf"){const{buildPdfClassSection:c}=await R(async()=>{const{buildPdfClassSection:p}=await import("./pdf-class-Dv7yTGFn.js");return{buildPdfClassSection:p}},[]),u=await c(n,t);u&&((await rr()).createPdf({pageSize:"A4",pageMargins:[24,24,24,28],defaultStyle:{font:"Roboto",fontSize:8.5,color:"#202020"},content:u.content}).download(`${u.listName}-${u.day}.pdf`),w("PDF dosyası indirildi."))}else a==="csv"?await fe(n,d,t):a==="word"&&await ye(n,d,t)}async function lr(e,a,s){const r=s.getState().history.records.find(o=>o.id===e);if(!r){w("Yoklama bulunamadı.");return}const n=`${Ee(r.listName)} - ${Ye(r.takenAt)}`;if(a==="pdf"){const{downloadSingleAttendancePdf:o}=await R(async()=>{const{downloadSingleAttendancePdf:i}=await import("./pdf-class-Dv7yTGFn.js");return{downloadSingleAttendancePdf:i}},[]);await o(e,s)}else a==="csv"?await fe([r],n,s):a==="word"&&await ye([r],n,s)}async function dr(e,a,s,t){if(e==="download-history-pdf"&&a.groupKey)return await Mt(a.groupKey,"pdf",s,t),!0;if(e==="download-single-pdf"&&a.attendanceId){const{downloadSingleAttendancePdf:r}=await R(async()=>{const{downloadSingleAttendancePdf:n}=await import("./pdf-class-Dv7yTGFn.js");return{downloadSingleAttendancePdf:n}},[]);return await r(a.attendanceId,t),!0}if(e==="download-day-pdf"&&a.day){const{downloadDayPdf:r}=await R(async()=>{const{downloadDayPdf:n}=await import("./pdf-day-CPJzmYD-.js");return{downloadDayPdf:n}},__vite__mapDeps([0,1]));return await r(a.day,t),!0}if(e==="download-group-range-pdf"&&a.rangeKey){const r=t.getState().history.records.filter(o=>!o.archivedAt||t.getState().history.showArchived),{downloadMasterRangePdf:n}=await R(async()=>{const{downloadMasterRangePdf:o}=await import("./pdf-master-BllJqcbs.js");return{downloadMasterRangePdf:o}},[]);return await n(r,a.rangeKey,t),!0}if(e==="export-format"&&a.format){Ae(a.target);const r=t.getState().history.records,n=a.format;if(a.day){const o=r.filter(l=>!l.archivedAt&&P(l.takenAt)===a.day),i=Sa(a.day);if(n==="pdf"){const{downloadDayPdf:l}=await R(async()=>{const{downloadDayPdf:d}=await import("./pdf-day-CPJzmYD-.js");return{downloadDayPdf:d}},__vite__mapDeps([0,1]));await l(a.day,t)}else n==="csv"?await fe(o,i,t):n==="word"&&await ye(o,i,t)}else if(a.rangeKey){const o=r.filter(i=>!i.archivedAt||t.getState().history.showArchived);if(n==="pdf"){const{downloadMasterRangePdf:i}=await R(async()=>{const{downloadMasterRangePdf:l}=await import("./pdf-master-BllJqcbs.js");return{downloadMasterRangePdf:l}},[]);await i(o,a.rangeKey,t)}else n==="csv"?await fe(o,a.rangeKey,t):n==="word"&&await ye(o,a.rangeKey,t)}else a.groupKey?await Mt(a.groupKey,n,s,t):a.attendanceId&&await lr(a.attendanceId,n,t);return!0}if(e==="toggle-card-select"&&a.groupKey){const r=dt(s,a.groupKey,t.getState().history.groupIndex);if(r&&r.group.items.length){Fn(r.group.items),Et();const n=document.getElementById(`historyCard-${a.groupKey}`);if(n){const o=Ie(r.group.items),i=n.querySelector(".card-checkbox");i&&(i.checked=o),n.classList.toggle("selected",o)}}return!0}if(e==="toggle-bucket-select"&&a.bucketKey){const r=t.getState(),n=r.history.records.filter(o=>o.archivedAt&&!r.history.showArchived?!1:r.history.groupingMode==="day"?P(o.takenAt)===a.bucketKey:r.history.groupingMode==="week"?De(o.takenAt).key===a.bucketKey:Ge(o.takenAt).key===a.bucketKey);return zn(n),Et(),t.navigate("history"),!0}return e==="toggle-selection-mode"?(Yn(),t.navigate("history"),!0):e==="toggle-fab-menu"?(document.getElementById("historyFabMenu")?.classList.toggle("hidden"),!0):e==="batch-export-format"&&a.format?(document.getElementById("historyFabMenu")?.classList.add("hidden"),await jn(a.format,t),!0):!1}function cr(e,a,s){const t=e.name.replace(/^eYoklama\s*[—-]\s*/i,""),r=f(e.fileId),n=a?`<div class="ios-settings-row">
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
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">${f(t)}</h2>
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
  `}function ur(e,a){const s=(e.meta?.courseTags||[]).join(", ");return`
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
                class="ios-segmented-btn ${a===r.mode?"active":""}"
                data-action="settings-set-sort-draft"
                data-sort="${r.mode}"
                aria-pressed="${a===r.mode}"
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
  `}function pr(e,a,s){const t=e.name.replace(/^eYoklama\s*[—-]\s*/i,"");return a?`
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-detail" ${s?"disabled":""}>
          ← Geri
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">Bu Defteri Kaldır / Sil</h2>
      </div>

      <div class="ios-preview-card">
        <strong>${f(t)}</strong>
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
          <strong>${f(t)}</strong>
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
    `}function pt(){return{notebookId:"",step:"list",permissions:[],isLoading:!1,hasLoaded:!1,errorMsg:"",roleDraft:"writer"}}let C=pt();function mr(){C=pt()}async function fr(e,a){C={...pt(),notebookId:e};const s=a.getState().session.accessToken;if(!s||!e){await a.refresh();return}C.isLoading=!0,await a.refresh();try{C.permissions=await ss(s,e),C.hasLoaded=!0}catch(t){C.errorMsg=t instanceof Error?t.message:"Hoca listesi alınamadı."}finally{C.isLoading=!1}await a.refresh()}function Bt(e){return e==="owner"?"Sahip":e==="writer"?"Yoklama Alabilir":"Sadece İzleyebilir"}function yr(e){if(C.step==="pick-role")return`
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
          <div><span class="pill">${Bt(C.roleDraft)}</span></div>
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
    `;const a=C.isLoading?'<p class="muted tiny" style="margin:0">Hocalar yükleniyor…</p>':C.permissions.length?`<div class="ios-settings-group">
          ${C.permissions.map(s=>`
            <div class="ios-settings-row">
              <div class="ios-settings-copy">
                <span class="ios-settings-title">${f(s.emailAddress||s.displayName||"Kullanıcı")}</span>
                <span class="ios-settings-sub">${Bt(s.role)}</span>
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

      ${a}

      <button type="button" class="btn wizard-primary-cta" data-action="settings-teacher-start-add">
        + Yeni Hoca Ekle
      </button>
    </div>
  `}async function hr(e,a,s,t){const r=t.getState(),n=r.session.accessToken,o=r.classes.activeNotebookId||"";if(e==="settings-teacher-start-add")return C.step="pick-role",await t.refresh(),!0;if(e==="settings-teacher-pick-role"&&(a.role==="writer"||a.role==="reader"))return C.roleDraft=a.role,C.step="enter-email",await t.refresh(),!0;if(e==="settings-teacher-back")return C.step=C.step==="enter-email"?"pick-role":"list",await t.refresh(),!0;if(e==="settings-add-permission"){const l=document.getElementById("settingsShareEmailInput")?.value.trim()||"";if(!l||!l.includes("@"))return w("Geçerli bir e-posta adresi girin."),!0;try{const d=await tt(n,o,l,C.roleDraft);C.permissions=[...C.permissions.filter(c=>c.id!==d.id),d],C.hasLoaded=!0,C.step="list",w(`${d.emailAddress} eklendi.`),await t.refresh()}catch(d){w(d instanceof Error?d.message:"Hoca eklenemedi.")}return!0}if(e==="settings-remove-permission"&&a.permissionId){try{await ns(n,o,a.permissionId),C.permissions=C.permissions.filter(i=>i.id!==a.permissionId),w("Erişim kaldırıldı."),await t.refresh()}catch(i){w(i instanceof Error?i.message:"Erişim kaldırılamadı.")}return!0}return!1}let G="main",ce="",$e=null,Ne=!1,Te=null;function gr(){mr(),G="main",ce="",$e=null,Ne=!1,Te=null}const Aa=e=>typeof document<"u"?document.getElementById(e):null;function xt(e,a,s){const t=a.filter(n=>n.fileId!==e.fileId),r=t[0]?.fileId||"";W(t),Xe(r),gr(),s.setState({classes:{notebooks:t,activeNotebookId:r,groups:[],lists:[]},history:{records:[],sessionDetailsCache:{},groupIndex:{}}})}function br(e,a,s){const{displayName:t,email:r}=e.getState().session,n=`
    <div class="stack" style="gap:6px">
      <span class="ios-section-label">Hesabım</span>
      <div class="ios-settings-group">
        <div class="ios-settings-row">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">${f(t||"Kullanıcı")}</span>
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
        ${s.map(l=>{const d=l.fileId===a,c=l.name.replace(/^eYoklama\s*[—-]\s*/i,""),u=l.ownedByMe?"Senin defterin":"Paylaşılan defter";return`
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
  `;return`<div class="stack" style="gap:20px">${n}${i}</div>`}function kr(e){const a=Aa("settingsPage");if(!a)return;const s=e.getState(),t=s.classes.notebooks||[],r=s.classes.activeNotebookId||t[0]?.fileId||"",n=ce||r,o=t.find(l=>l.fileId===n)||t[0],i=!!o?.ownedByMe;if(G==="notebook-detail"&&o)a.innerHTML=cr(o,o.fileId===r,i);else if(G==="teachers"&&o&&i)a.innerHTML=yr(o.fileId);else if(G==="advanced"&&o&&i){const l=$e||o.meta?.sortMode||"kaynak_sira";a.innerHTML=ur(o,l)}else G==="delete-confirm"&&o?a.innerHTML=pr(o,i,Ne):(G="main",ce="",a.innerHTML=br(e,r,t));Te&&(a.innerHTML+=fn(Te)),e.updateTopBar()}async function Dt(e,a,s,t){if(await hr(e,a,s,t))return!0;const r=t.getState(),n=r.session.accessToken,o=r.classes.notebooks||[],i=r.classes.activeNotebookId||o[0]?.fileId||"",l=ce||i,d=o.find(c=>c.fileId===l)||o.find(c=>c.fileId===i);if(e==="settings-open-help-guide"&&(a.guide==="source-sync"||a.guide==="bottom-rows"||a.guide==="sort-mode"))return Te=a.guide,await t.refresh(),!0;if(e==="settings-close-help-guide")return Te=null,await t.refresh(),!0;if(e==="settings-open-notebook-detail"&&a.fileId)return ce=a.fileId,G="notebook-detail",await t.refresh(),!0;if(e==="settings-back-detail")return G="notebook-detail",await t.refresh(),!0;if(e==="settings-back-main")return ce="",G="main",await t.refresh(),!0;if(e==="settings-open-teachers")return d?.ownedByMe&&(G="teachers",await fr(d.fileId,t)),!0;if(e==="settings-open-advanced")return d?.ownedByMe&&($e=d.meta?.sortMode||"kaynak_sira",G="advanced",await t.refresh()),!0;if(e==="settings-open-delete")return d&&(G="delete-confirm",await t.refresh()),!0;if(e==="settings-set-sort-draft"&&a.sort)return $e=a.sort,await t.refresh(),!0;if(e==="settings-save-meta-prefs"){if(!d?.ownedByMe)return!0;const c=Aa("settingsCourseTagsInput"),u=$e||d.meta?.sortMode||"kaynak_sira",p=(c?.value||"").split(",").map(b=>b.trim()).filter(Boolean),m={notebookName:d.meta?.notebookName||d.name,version:d.meta?.version??4,createdAt:d.meta?.createdAt||new Date().toISOString(),sourceMapping:d.meta?.sourceMapping,sortMode:u,courseTags:p},y=r.classes.groups||[],k=new Set(y.map(b=>b.sheetId));try{await Ke(n,d.fileId,k,y,m);const b=o.map(g=>g.fileId===d.fileId?{...g,meta:m}:g);W(b),t.setState({classes:{notebooks:b}}),w("Tercihler kaydedildi."),G="main",await t.refresh()}catch(b){w(b instanceof Error?b.message:"Tercihler kaydedilemedi.")}return!0}if(e==="settings-leave-notebook")return d&&(xt(d,o,t),w(`"${d.name}" listeden kaldırıldı.`),await t.refresh()),!0;if(e==="settings-trash-notebook"){if(!d?.ownedByMe||Ne)return!0;Ne=!0,await t.refresh();try{await rs(n,d.fileId);const c=d.name.replace(/^eYoklama\s*[—-]\s*/i,"");xt(d,o,t),w(`"${c}" Google Drive çöp kutusuna taşındı.`)}catch(c){Ne=!1,w(c instanceof Error?c.message:"Defter silinemedi.")}return await t.refresh(),!0}return!1}const L=e=>typeof document<"u"?document.getElementById(e):null;function vr(e,a){switch(e){case"classes":return"eYoklama";case"history":return"Çıktı Al";case"settings":return"Ayarlar";default:return"eYoklama"}}function Ma(e){if(typeof document>"u")return;const s=e.getState().session.currentTab,t=s==="classes"&&le().isOpen,r=s==="classes"&&!t,n=L("topBrandLogo")||document.querySelector("#topBrandBtn .login-mark");n&&n.classList.toggle("hidden",!r);const o=L("topBackBtn");o&&o.classList.toggle("hidden",r);const i=document.querySelector(".brand-title");i&&(i.textContent=t?"Ayarlar":vr(s));const l=L("topBrandBtn");l&&l.setAttribute("title",t?"Ayarlara Dön":r?"Ana Sayfa":"Ana Sayfaya Dön");const d=!t&&(s==="classes"||s==="history"),c=L("topNavActions")||document.querySelector(".top-nav-actions");c&&c.classList.toggle("hidden",!d),L("topClassesBtn")?.classList.toggle("active",s==="classes"),L("topHistoryBtn")?.classList.toggle("active",s==="history"),L("topSettingsBtn")?.classList.toggle("active",s==="settings")}function wr(e){if(typeof document>"u")return;const a=()=>{const s=le();if(s.isOpen){if(s.isBusy)return;be(e.getState().session.accessToken),e.navigate("settings")}else e.navigate("classes")};L("topBrandBtn")?.addEventListener("click",a),L("topBackBtn")?.addEventListener("click",s=>{s.stopPropagation(),a()}),L("topClassesBtn")?.addEventListener("click",()=>e.navigate("classes")),L("topHistoryBtn")?.addEventListener("click",()=>e.navigate("history")),L("topSettingsBtn")?.addEventListener("click",()=>e.navigate("settings"))}function $r(e){const a=e.tagName.toUpperCase();if(a==="SELECT"||a==="TEXTAREA")return!0;if(a==="INPUT"){const s=(e.type||"text").toLowerCase();return s!=="checkbox"&&s!=="radio"&&s!=="button"&&s!=="submit"}return!1}function Le(e,a){Ma(a),e==="classes"?Gn(a):e==="history"?er(a):e==="settings"&&kr(a)}let Gt=!1;function Nr(e){typeof document>"u"||Gt||(Gt=!0,wr(e),window.addEventListener("offline",()=>{w("Şu an çevrimdışısınız.")}),window.addEventListener("online",()=>{w("İnternet bağlantısı yeniden kuruldu."),fa(e)}),document.addEventListener("click",async a=>{const s=a.target;if(!s)return;const t=s.closest("[data-action]");if(!t||!t.dataset.action||$r(t))return;const r=t.dataset.action,n=t.dataset;r==="google-login"||r==="google-login-remembered"||r==="google-login-switch"?(await Xa(e,r==="google-login-remembered"?"remembered":r==="google-login-switch"?"switch":"default"),e.getState().session.isAuthenticated&&await Ns(e)):r==="pwa-install"?await Qa():r==="settings-logout"?(await qa(e),Ut()):await Ct(r,n,t,e)||await Us(r,n,t,e)||await Dt(r,n,t,e)||await At(r,n,t,e)||(r==="switch-tab"?e.navigate(n.tab||"classes"):r==="cycle-history-mode"?(e.setState({history:{groupingMode:Hn(e.getState().history.groupingMode)}}),Le(e.getState().session.currentTab,e)):r==="toggle-archive"?(e.setState({history:{showArchived:!e.getState().history.showArchived}}),Le(e.getState().session.currentTab,e)):r==="copy-history-all"&&n.groupKey?await nr(n.groupKey,e,t):r==="copy-single-attendance"&&n.attendanceId?await sr(n.attendanceId,e,t):r==="scroll-history-right"&&n.target?document.getElementById(n.target)?.scrollBy({left:160,behavior:"smooth"}):r==="toggle-export-menu"&&n.target?ir(n.target):await dr(r,n,ae,e))}),document.addEventListener("change",async a=>{const s=a.target;if(!s)return;const t=s.closest('select[data-action], input[type="date"][data-action]');if(!t||!t.dataset.action)return;const r=t.dataset.action,n=t.dataset;await Ct(r,n,t,e)||await Dt(r,n,t,e)||await At(r,n,t,e)}),document.addEventListener("input",a=>{const s=a.target;if(s?.id==="takeStudentSearchInput")js(s,e);else if(s?.id==="classesGroupSearchInput")xn(s,e);else if(s?.id==="wizNotebookName"){const t=document.getElementById("wizMiniSheetTopTitle");if(t){const r=s.value.trim();t.textContent=r||"Yoklamalar Tablosu"}}else if(s?.id==="wizCurrentGroupName"){const t=document.getElementById("wizMiniTabActiveName");if(t){const r=s.value.trim();t.textContent=r||t.dataset.fallback||"İlk Yoklaman"}}}),document.addEventListener("toggle",async a=>{const s=a.target;if(s?.dataset?.action==="toggle-history-group"){const t=s.dataset.groupKey;t&&s.open&&await tr(t,e)}},!0))}const Pe={getState:ft,setState:Ot,navigate:e=>za.navigate(e),refresh:async()=>{Le(ft().session.currentTab,Pe)},updateTopBar:()=>Ma(Pe)};function Sr(){typeof navigator<"u"&&"serviceWorker"in navigator&&window.location.protocol.startsWith("http")&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").then(a=>{a.update().catch(()=>{})}).catch(a=>{console.warn("[eYoklama] ServiceWorker registration skipped:",a)});let e=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{e||(e=!0,window.location.reload())})})}let Lt=!1;function Pt(){Lt||(Lt=!0,Kt(e=>Le(e,Pe)),Ut(),Nr(Pe),Sr(),console.info("[eYoklama] Thin Operator & Reporting Architecture initialized."))}typeof document<"u"&&(document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Pt):Pt());export{Er as a,Tr as b,Ee as c,P as d,rr as e,Sa as f,Rr as n,Ye as p,Ca as s,w as t};
//# sourceMappingURL=main-DQoEf0AP.js.map
