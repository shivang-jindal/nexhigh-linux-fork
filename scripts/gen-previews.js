/* Generate mock preview graphics for the Student and Teacher editions. */
const fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'..','app','assets','previews');
fs.mkdirSync(OUT,{recursive:true});
function frame(title,rows,footer){
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">';
  s+='<rect width="800" height="450" fill="#000"/>';
  s+='<rect width="800" height="34" fill="#001a0b"/><rect y="33" width="800" height="1" fill="#00ff66"/>';
  s+='<path d="M12 9h16v16H12z" fill="none" stroke="#00ff66" stroke-width="2"/><path d="M16 22V12l8 10V12" fill="none" stroke="#00ff66"/>';
  s+='<text x="40" y="22" fill="#00ff66" font-family="monospace" font-size="14">'+title+'</text>';
  s+='<rect x="600" y="7" width="188" height="20" fill="#000" stroke="#00ff66"/><text x="610" y="21" fill="#00ff66" font-family="monospace" font-size="10">'+footer+'</text>';
  let y=70;
  rows.forEach(r=>{
    s+='<rect x="24" y="'+(y-16)+'" width="752" height="46" fill="#000" stroke="#0f6a38"/>';
    s+='<text x="38" y="'+y+'" fill="#00ff66" font-family="monospace" font-size="12">'+r+'</text>';y+=56;
  });
  s+='<rect x="24" y="410" width="752" height="1" fill="#0f6a38"/>';
  s+='<text x="24" y="428" fill="#2f9e5c" font-family="monospace" font-size="10">NexHigh Classroom Edition — local, consent-based, visible status only</text>';
  return s+'</svg>\n';
}
fs.writeFileSync(path.join(OUT,'student.svg'),frame('NexHigh Classroom — STUDENT EDITION',[
  '● STUDENT SESSION ACTIVE            [ Leave session ]',
  'Allowed: Question Bank · Exam · Session Error Log',
  'Exam: 20:00 remaining   Answers saved locally',
  'Monitoring banner visible — no keystrokes or screen capture'
],'STUDENT KIOSK  ●'));
fs.writeFileSync(path.join(OUT,'teacher.svg'),frame('NexHigh Classroom — TEACHER EDITION',[
  'ROSTER  ● Alice  student  ● Ben  exam  ● Cara  student',
  'Alice   12:41 exam_start   12:42 exam_submit',
  'Ben     12:40 session_start   12:44 session_error: 1',
  'Class report: export (manual)   Connection: HTTPS'
],'TEACHER MODE  ●'));
console.log('previews:',fs.readdirSync(OUT).join(', '));