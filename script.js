/* StudentInfo — frontend-only student information system.
   Data is stored in browser localStorage. Use sample records for demonstration. */
const $ = (id) => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
const seedStudents = [
 {id:1,student_id:"S-2026-001",name:"Ananya Kumar",dob:"2005-04-12",gender:"Female",nationality:"Indian",blood_group:"O+",contact:"+91 98765 43210",email:"ananya@example.com",department:"Computer Science",year:"3rd Year",status:"Active",enrollment_date:"2024-06-01",gpa:"8.7",city_state:"Trichy, Tamil Nadu",guardian:{name:"Ravi Kumar",contact:"+91 98765 43211",relation:"Father"}},
 {id:2,student_id:"S-2026-002",name:"Arjun Raj",dob:"2004-11-02",gender:"Male",nationality:"Indian",blood_group:"B+",contact:"+91 98765 43212",email:"arjun@example.com",department:"Business Administration",year:"4th Year",status:"Active",enrollment_date:"2023-06-01",gpa:"8.1",city_state:"Coimbatore, Tamil Nadu",guardian:{name:"Kumar Raj",contact:"+91 98765 43213",relation:"Father"}},
 {id:3,student_id:"S-2026-003",name:"Meera S",dob:"2006-02-18",gender:"Female",nationality:"Indian",blood_group:"A+",contact:"+91 98765 43214",email:"meera@example.com",department:"Information Technology",year:"2nd Year",status:"Active",enrollment_date:"2025-06-01",gpa:"9.0",city_state:"Salem, Tamil Nadu",guardian:{name:"Suresh",contact:"+91 98765 43215",relation:"Father"}},
 {id:4,student_id:"S-2026-004",name:"Vikram Prasad",dob:"2003-07-23",gender:"Male",nationality:"Indian",blood_group:"AB+",contact:"+91 98765 43216",email:"vikram@example.com",department:"Electronics",year:"4th Year",status:"Graduated",enrollment_date:"2022-06-01",gpa:"7.8",city_state:"Madurai, Tamil Nadu",guardian:{name:"Prasad",contact:"+91 98765 43217",relation:"Father"}},
 {id:5,student_id:"S-2026-005",name:"Nila Devi",dob:"2005-09-09",gender:"Female",nationality:"Indian",blood_group:"O-",contact:"+91 98765 43218",email:"nila@example.com",department:"Mechanical",year:"3rd Year",status:"Active",enrollment_date:"2024-06-01",gpa:"8.4",city_state:"Erode, Tamil Nadu",guardian:{name:"Devi",contact:"+91 98765 43219",relation:"Mother"}}
];
const load = (key, fallback) => { try { const v=localStorage.getItem("studentinfo_"+key); return v?JSON.parse(v):fallback; } catch { return fallback; } };
let students=load("students",seedStudents), academics=load("academics",[
 {id:1,student_id:1,subject:"Database Management",grade:"A",credits:4,semester:"Semester 4"},
 {id:2,student_id:1,subject:"Java Programming",grade:"A+",credits:3,semester:"Semester 4"},
 {id:3,student_id:2,subject:"Business Analytics",grade:"B+",credits:3,semester:"Semester 6"}
]), attendance=load("attendance",[]), fees=load("fees",[
 {id:1,student_id:1,type:"Tuition fee",amount:25000,due:today,status:"Paid"},
 {id:2,student_id:2,type:"Exam fee",amount:2500,due:today,status:"Pending"}
]), documents=load("documents",[]);
let currentStep=1, editing=false;
function persist(){["students","academics","attendance","fees","documents"].forEach(k=>localStorage.setItem("studentinfo_"+k,JSON.stringify(eval(k))));}
function initials(name=""){return name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();}
function studentById(id){return students.find(s=>s.id===Number(id));}
function studentName(id){return studentById(id)?.name||"Unknown student";}
function money(n){return "₹"+Number(n||0).toLocaleString("en-IN");}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600);}
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));
 document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 const names={dashboard:"Dashboard overview",students:"Student directory",register:"Student registration",academics:"Academic records",attendance:"Attendance records",fees:"Fee management",documents:"Student documents",reports:"Reports centre"};
 $("pageTitle").textContent=names[page]||"StudentInfo";$("crumb").textContent=names[page]||"Dashboard";$("sidebar").classList.remove("open");
 if(page==="register"&&!editing) resetStudentForm();
 renderAll();
}
function navTo(page){showPage(page);}
document.addEventListener("click",e=>{const nav=e.target.closest("[data-page]");if(nav)showPage(nav.dataset.page);const go=e.target.closest("[data-go]");if(go)showPage(go.dataset.go);});
$("loginForm").addEventListener("submit",e=>{e.preventDefault();if($("loginEmail").value.trim()&&$("loginPassword").value){$("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");sessionStorage.setItem("studentinfo_logged","yes");renderAll();}else toast("Enter demo login details.");});
$("logoutBtn").addEventListener("click",()=>{sessionStorage.removeItem("studentinfo_logged");$("app").classList.add("hidden");$("loginScreen").classList.remove("hidden");});
if(sessionStorage.getItem("studentinfo_logged")){$("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");}
$("todayText").textContent=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});$("yearNow").textContent=new Date().getFullYear();
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("studentinfo_dark",document.body.classList.contains("dark")?"yes":"no");});
if(localStorage.getItem("studentinfo_dark")==="yes")document.body.classList.add("dark");
function studentRow(s,actions=true){return `<tr><td><div class="student-cell"><span class="student-avatar">${safe(initials(s.name))}</span><span><b>${safe(s.name)}</b><small>${safe(s.email||"No email added")}</small></span></div></td><td>${safe(s.student_id)}</td><td>${safe(s.department)}</td><td>${safe(s.year)}</td><td>${safe(s.contact)}</td><td><span class="status ${safe(s.status)}">${safe(s.status)}</span></td><td>${actions?`<button class="action-btn" title="View profile" onclick="viewProfile(${s.id})"><i class="fa-regular fa-eye"></i></button><button class="action-btn" title="Edit" onclick="editStudent(${s.id})"><i class="fa-regular fa-pen-to-square"></i></button><button class="action-btn" title="Delete" onclick="deleteStudent(${s.id})"><i class="fa-regular fa-trash-can"></i></button>`:""}</td></tr>`;}
function renderDashboard(){
 $("statStudents").textContent=students.length;$("statActive").textContent=students.filter(s=>s.status==="Active").length;
 const todays=attendance.filter(a=>a.date===today);$("statAttendance").textContent=todays.length?Math.round(todays.filter(a=>a.status==="Present").length/todays.length*100)+"%":"—";
 $("statFees").textContent=money(fees.filter(f=>f.status==="Paid").reduce((a,f)=>a+Number(f.amount),0));
 $("recentStudents").innerHTML=students.slice().sort((a,b)=>b.id-a.id).slice(0,5).map(s=>`<tr><td><div class="student-cell"><span class="student-avatar">${safe(initials(s.name))}</span><b>${safe(s.name)}</b></div></td><td>${safe(s.student_id)}</td><td>${safe(s.department)}</td><td>${safe(s.year)}</td><td><span class="status ${safe(s.status)}">${safe(s.status)}</span></td><td><button class="action-btn" onclick="viewProfile(${s.id})"><i class="fa-regular fa-eye"></i></button></td></tr>`).join("")||emptyRow(6,"No student records yet");
 const counts={};students.forEach(s=>counts[s.department]=(counts[s.department]||0)+1);const max=Math.max(1,...Object.values(counts));
 $("departmentChart").innerHTML=Object.entries(counts).map(([d,n])=>`<div class="bar-row"><span>${safe(d)}</span><div class="bar-track"><div class="bar-fill" style="width:${n/max*100}%"></div></div><b>${n}</b></div>`).join("")||'<p class="muted">No department data available.</p>';
}
function renderStudents(){
 const q=($("studentSearch").value||"").toLowerCase(),dep=$("departmentFilter").value,status=$("statusFilter").value;
 const list=students.filter(s=>(!q||[s.name,s.student_id,s.email,s.contact].join(" ").toLowerCase().includes(q))&&(!dep||s.department===dep)&&(!status||s.status===status));
 $("studentsTable").innerHTML=list.map(s=>studentRow(s)).join("")||emptyRow(7,"No matching students found");$("studentCount").textContent=`${list.length} student${list.length===1?"":"s"}`;
}
function emptyRow(n,msg){return `<tr><td colspan="${n}" style="text-align:center;padding:28px;color:#9aa7a1">${msg}</td></tr>`;}
["studentSearch","departmentFilter","statusFilter"].forEach(id=>$(id).addEventListener("input",renderStudents));
function refreshSelects(){
 const opts=students.map(s=>`<option value="${s.id}">${safe(s.name)} · ${safe(s.student_id)}</option>`).join("");
 ["academicStudent","attendanceStudent","feeStudent","documentStudent"].forEach(id=>$(id).innerHTML=opts||'<option value="">Register a student first</option>');
}
function renderAcademics(){$("academicTable").innerHTML=academics.slice().reverse().map(a=>`<tr><td>${safe(studentName(a.student_id))}</td><td>${safe(a.subject)}</td><td><b>${safe(a.grade)}</b></td><td>${safe(a.credits)}</td><td>${safe(a.semester)}</td><td><button class="action-btn" onclick="removeItem('academics',${a.id})"><i class="fa-regular fa-trash-can"></i></button></td></tr>`).join("")||emptyRow(6,"No academic records added.");}
function renderAttendance(){
 $("presentCount").textContent=attendance.filter(a=>a.status==="Present").length;$("absentCount").textContent=attendance.filter(a=>a.status==="Absent").length;$("lateCount").textContent=attendance.filter(a=>a.status==="Late").length;
 $("attendanceTable").innerHTML=attendance.slice().reverse().map(a=>`<tr><td>${safe(studentName(a.student_id))}</td><td>${safe(a.date)}</td><td>${safe(a.course)}</td><td><span class="status ${safe(a.status)}">${safe(a.status)}</span></td><td><button class="action-btn" onclick="removeItem('attendance',${a.id})"><i class="fa-regular fa-trash-can"></i></button></td></tr>`).join("")||emptyRow(5,"No attendance entries yet.");
}
function renderFees(){$("feesTable").innerHTML=fees.slice().reverse().map(f=>`<tr><td>${safe(studentName(f.student_id))}</td><td>${safe(f.type)}</td><td>${money(f.amount)}</td><td>${safe(f.due||"—")}</td><td><span class="status ${safe(f.status)}">${safe(f.status)}</span></td><td>${f.status==="Pending"?`<button class="text-btn" onclick="markPaid(${f.id})">Mark paid</button>`:`<button class="action-btn" onclick="removeItem('fees',${f.id})"><i class="fa-regular fa-trash-can"></i></button>`}</td></tr>`).join("")||emptyRow(6,"No fee records yet.");}
function renderDocuments(){$("documentsTable").innerHTML=documents.slice().reverse().map(d=>`<tr><td><i class="fa-regular fa-file-lines" style="color:var(--green);margin-right:7px"></i>${safe(d.name)}</td><td>${safe(studentName(d.student_id))}</td><td>${safe(d.type)}</td><td>${safe(d.date)}</td><td><button class="action-btn" onclick="removeItem('documents',${d.id})"><i class="fa-regular fa-trash-can"></i></button></td></tr>`).join("")||emptyRow(5,"No documents added yet.");}
function renderReports(){
 $("reportStudents").textContent=students.length;$("reportAcademics").textContent=academics.length;$("reportAttendance").textContent=attendance.length;$("reportPending").textContent=money(fees.filter(f=>f.status==="Pending").reduce((a,f)=>a+Number(f.amount),0));
 const counts={};students.forEach(s=>counts[s.department]=(counts[s.department]||0)+1);$("reportDepartmentSummary").innerHTML=Object.entries(counts).map(([d,n])=>`<div class="summary-row"><span>${safe(d)}</span><b>${n} students</b></div>`).join("")||'<p class="muted">No records available.</p>';
}
function renderAll(){refreshSelects();renderDashboard();renderStudents();renderAcademics();renderAttendance();renderFees();renderDocuments();renderReports();}
function resetStudentForm(){
 editing=false;currentStep=1;$("studentForm").reset();$("editStudentId").value="";$("nationality").value="Indian";$("enrollmentDate").value=today;$("registerHeading").textContent="Register a student";showFormStep(1);
}
function showFormStep(n){currentStep=n;document.querySelectorAll(".form-step").forEach(x=>x.classList.toggle("active",Number(x.dataset.formStep)===n));document.querySelectorAll(".stepper .step").forEach(x=>{const k=Number(x.dataset.step);x.classList.toggle("active",k===n);x.classList.toggle("done",k<n);});$("prevStep").disabled=n===1;$("nextStep").classList.toggle("hidden",n===3);$("saveStudent").classList.toggle("hidden",n!==3);$("stepLabel").textContent=`Step ${n} of 3`;}
$("nextStep").addEventListener("click",()=>{const fields=currentStep===1?["fullName","contact"]:currentStep===2?["department"]:[];for(const id of fields){if(!$(id).reportValidity())return;}showFormStep(Math.min(3,currentStep+1));});
$("prevStep").addEventListener("click",()=>showFormStep(Math.max(1,currentStep-1)));
$("studentForm").addEventListener("submit",e=>{
 e.preventDefault();if(currentStep!==3)return;
 const id=Number($("editStudentId").value)||Date.now(),existing=studentById(id),code=$("studentCode").value.trim()||`S-${new Date().getFullYear()}-${String(students.length+1).padStart(3,"0")}`;
 const s={id,student_id:code,name:$("fullName").value.trim(),dob:$("dob").value,gender:$("gender").value,nationality:$("nationality").value,blood_group:$("bloodGroup").value,contact:$("contact").value.trim(),email:$("email").value.trim(),department:$("department").value,year:$("year").value,status:$("academicStatus").value,enrollment_date:$("enrollmentDate").value,gpa:$("gpa").value,permanent_address:$("permanentAddress").value,current_address:$("currentAddress").value,city_state:$("cityState").value,pin_code:$("pinCode").value,guardian:{father:$("fatherName").value,mother:$("motherName").value,name:$("fatherName").value||$("motherName").value,contact:$("guardianContact").value,email:$("guardianEmail").value,relation:$("guardianRelation").value}};
 if(existing)students=students.map(x=>x.id===id?s:x);else students.push(s);persist();toast(existing?"Student profile updated.":"Student registered successfully.");resetStudentForm();showPage("students");
});
function editStudent(id){
 const s=studentById(id);if(!s)return;editing=true;showPage("register");$("registerHeading").textContent="Edit student profile";$("editStudentId").value=s.id;
 const map={fullName:"name",dob:"dob",gender:"gender",nationality:"nationality",bloodGroup:"blood_group",contact:"contact",email:"email",studentCode:"student_id",department:"department",year:"year",enrollmentDate:"enrollment_date",academicStatus:"status",gpa:"gpa",permanentAddress:"permanent_address",currentAddress:"current_address",cityState:"city_state",pinCode:"pin_code",fatherName:"guardian.father",motherName:"guardian.mother",guardianContact:"guardian.contact",guardianEmail:"guardian.email",guardianRelation:"guardian.relation"};
 Object.entries(map).forEach(([field,key])=>{let v=key.split(".").reduce((o,k)=>o?.[k],s);$(field).value=v||"";});showFormStep(1);
}
function deleteStudent(id){if(!confirm("Delete this student and their linked records?"))return;students=students.filter(s=>s.id!==id);academics=academics.filter(a=>a.student_id!==id);attendance=attendance.filter(a=>a.student_id!==id);fees=fees.filter(f=>f.student_id!==id);documents=documents.filter(d=>d.student_id!==id);persist();renderAll();toast("Student and linked records deleted.");}
function viewProfile(id){
 const s=studentById(id);if(!s)return;const details=[["Student ID",s.student_id],["Date of birth",s.dob],["Gender",s.gender],["Nationality",s.nationality],["Blood group",s.blood_group],["Contact",s.contact],["Email",s.email],["Department",s.department],["Year",s.year],["Enrollment date",s.enrollment_date],["CGPA",s.gpa],["City & state",s.city_state],["Permanent address",s.permanent_address],["Current address",s.current_address],["Guardian",s.guardian?.name],["Guardian contact",s.guardian?.contact]];
 $("profileContent").innerHTML=`<div class="profile-header"><div class="profile-big-avatar">${safe(initials(s.name))}</div><div><h2>${safe(s.name)}</h2><p>${safe(s.department)} · ${safe(s.year)} <span class="status ${safe(s.status)}">${safe(s.status)}</span></p></div></div><div class="profile-details">${details.map(([k,v])=>`<div class="detail-item"><small>${safe(k)}</small><b>${safe(v||"Not provided")}</b></div>`).join("")}</div><div class="profile-actions"><button class="btn primary" onclick="closeProfile();editStudent(${s.id})"><i class="fa-regular fa-pen-to-square"></i> Edit profile</button><button class="btn secondary" onclick="generateIdCard(${s.id})"><i class="fa-regular fa-id-card"></i> Student ID card</button></div>`;
 $("profileModal").classList.remove("hidden");
}
function closeProfile(){$("profileModal").classList.add("hidden");}
$("closeProfile").addEventListener("click",closeProfile);$("profileModal").addEventListener("click",e=>{if(e.target===$("profileModal"))closeProfile();});
function generateIdCard(id){const s=studentById(id);if(!s)return;const w=window.open("","_blank","width=500,height=400");if(!w){toast("Allow pop-ups to generate the ID card.");return;}w.document.write(`<html><head><title>Student ID Card</title><style>body{font-family:Arial;background:#f1f5f3;padding:30px}.card{width:350px;background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 25px #0002;margin:auto}.head{background:#059669;color:white;padding:18px;text-align:center;font-weight:bold}.body{text-align:center;padding:22px}.avatar{width:65px;height:65px;border-radius:50%;background:#d1fae5;color:#047857;display:grid;place-items:center;margin:0 auto 10px;font-size:22px;font-weight:bold}.name{font-size:19px;font-weight:bold}.meta{font-size:12px;color:#667;margin:7px}.foot{background:#e8f8f1;padding:10px;text-align:center;color:#047857;font-size:11px}</style></head><body><div class="card"><div class="head">STUDENT INFORMATION SYSTEM</div><div class="body"><div class="avatar">${safe(initials(s.name))}</div><div class="name">${safe(s.name)}</div><div class="meta">${safe(s.student_id)}</div><div class="meta">${safe(s.department)} · ${safe(s.year)}</div><div class="meta">${safe(s.contact)}</div></div><div class="foot">STUDENT ID CARD · ${new Date().getFullYear()}</div></div><script>window.print()<\/script></body></html>`);w.document.close();}
$("academicForm").addEventListener("submit",e=>{e.preventDefault();academics.push({id:Date.now(),student_id:Number($("academicStudent").value),subject:$("subject").value.trim(),grade:$("grade").value,credits:Number($("credits").value),semester:$("semester").value});persist();$("academicForm").reset();renderAll();toast("Academic record added.");});
$("attendanceDate").value=today;$("attendanceForm").addEventListener("submit",e=>{e.preventDefault();attendance.push({id:Date.now(),student_id:Number($("attendanceStudent").value),date:$("attendanceDate").value,course:$("attendanceCourse").value||"General",status:$("attendanceStatus").value});persist();renderAll();toast("Attendance saved.");});
$("feeForm").addEventListener("submit",e=>{e.preventDefault();fees.push({id:Date.now(),student_id:Number($("feeStudent").value),type:$("feeType").value,amount:Number($("feeAmount").value),due:$("feeDue").value,status:$("feeStatus").value});persist();$("feeForm").reset();renderAll();toast("Fee record added.");});
$("documentForm").addEventListener("submit",e=>{e.preventDefault();const file=$("documentFile").files[0];if(!file)return;documents.push({id:Date.now(),student_id:Number($("documentStudent").value),name:$("documentName").value.trim()||file.name,type:file.name.split(".").pop().toUpperCase(),date:today,fileName:file.name,size:file.size});persist();$("documentForm").reset();renderAll();toast("Document metadata saved.");});
function removeItem(type,id){if(!confirm("Remove this record?"))return; if(type==="academics")academics=academics.filter(x=>x.id!==id);if(type==="attendance")attendance=attendance.filter(x=>x.id!==id);if(type==="fees")fees=fees.filter(x=>x.id!==id);if(type==="documents")documents=documents.filter(x=>x.id!==id);persist();renderAll();toast("Record removed.");}
function markPaid(id){fees=fees.map(f=>f.id===id?{...f,status:"Paid",paid_date:today}:f);persist();renderAll();toast("Fee marked as paid.");}
function downloadCSV(filename,rows){
 if(!rows.length){toast("There is no data to export yet.");return;}const cols=[...new Set(rows.flatMap(r=>Object.keys(r)))];const csv=[cols.join(","),...rows.map(r=>cols.map(k=>`"${String(r[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);toast("CSV report downloaded.");
}
function studentExportRows(){return students.map(s=>({student_id:s.student_id,name:s.name,dob:s.dob,gender:s.gender,nationality:s.nationality,contact:s.contact,email:s.email,department:s.department,year:s.year,status:s.status,enrollment_date:s.enrollment_date,gpa:s.gpa,address:s.city_state}));}
function academicExportRows(){return academics.map(a=>({student:studentName(a.student_id),subject:a.subject,grade:a.grade,credits:a.credits,semester:a.semester}));}
function attendanceExportRows(){return attendance.map(a=>({student:studentName(a.student_id),date:a.date,course:a.course,status:a.status}));}
function feeExportRows(){return fees.map(f=>({student:studentName(f.student_id),fee_type:f.type,amount:f.amount,due_date:f.due,status:f.status}));}
$("exportStudents").addEventListener("click",()=>downloadCSV("student-directory.csv",studentExportRows()));
$("exportFees").addEventListener("click",()=>downloadCSV("fee-ledger.csv",feeExportRows()));
$("reportStudentExport").addEventListener("click",()=>downloadCSV("student-directory.csv",studentExportRows()));
$("reportAcademicExport").addEventListener("click",()=>downloadCSV("academic-records.csv",academicExportRows()));
$("reportAttendanceExport").addEventListener("click",()=>downloadCSV("attendance-records.csv",attendanceExportRows()));
$("reportFeeExport").addEventListener("click",()=>downloadCSV("fee-ledger.csv",feeExportRows()));
renderAll();
