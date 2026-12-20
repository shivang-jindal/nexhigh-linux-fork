/* Edition configuration — separate per edition, shared by all ISO recipes.
 * Student and Teacher are deliberately different editions: different visual
 * layouts (edition-layouts.css) and different, curated tool sets. Both keep
 * the same core OS behaviour and the same functionality for the tools they do
 * include. Offensive, VPN, download-install and developer-only tools are
 * excluded from both classroom editions.
 */
window.NX_EDITION_CONFIGS = {
  student: {
    id: 'student',
    name: 'NexHigh Classroom — Student',
    description: 'Calm blue/cyan kiosk: learning, notes, calculations, local AI and everyday offline tools.',
    mode: 'student',
    theme: 'dark',
    layout: 'hacker',
    wallpaper: 'nexhigh3d',
    categories: ['Education', 'Utilities'],
    allow: [
      'files','notepad','paint','calculator','calendar','charmap','magnifier','osk',
      'stickies','searchfiles','diskusage','shutdown','mediahub','about','handbook',
      'learninglab','questionbank','localai','localworkspace','drivesync','packages',
      'academictools','aiplugins','units','statslab','markdown','textlab',
      'csvexplorer','jsonbeautify','epochconv','timeline','terminal','troubleshooter',
      'controlcenter','classroom'
    ],
    deny: [
      'teacherconsole','classreport','sessionerrors','webfilter','hostbridge','hostapps',
      'devstudio','codeeditor','kernellab','vpnkit','protonvpn','distrodownloader',
      'heavydownloads','debiancompat','cloudidentity','passkeylab','liveassistant',
      'camera','soundrec','capture','clipboard','websocket','nmap','payload',
      'shellforge','wordlist','xploit','simlab','irreport','report','filevault',
      'pkgdownloader','nexusconsole','nexuslauncher','settings2','settings',
      'packetforge','httpforge','webrecon','osintel','hashlab','hashbench'
    ]
  },

  teacher: {
    id: 'teacher',
    name: 'NexHigh Classroom — Teacher',
    description: 'Warm plum/amber workstation: classroom control, reports, assessment, AI and administration.',
    mode: 'teacher',
    theme: 'dark',
    layout: 'professional',
    wallpaper: 'nexhighpro3d',
    categories: ['Education', 'Utilities', 'System'],
    allow: [
      'files','notepad','paint','calculator','calendar','charmap','magnifier','osk',
      'stickies','searchfiles','diskusage','shutdown','mediahub','about','handbook',
      'learninglab','questionbank','classreport','sessionerrors','report','teacherconsole',
      'studentmode','localai','localworkspace','drivesync','packages','settings',
      'academictools','aiplugins','units','statslab','markdown','textlab',
      'csvexplorer','jsonbeautify','epochconv','timeline','terminal','troubleshooter',
      'taskmgr','devcheck','memoryguard','controlcenter','classroom'
    ],
    deny: [
      'webfilter','hostbridge','hostapps','devstudio','codeeditor','kernellab','vpnkit',
      'protonvpn','distrodownloader','heavydownloads','debiancompat','cloudidentity',
      'passkeylab','liveassistant','camera','soundrec','capture','clipboard','websocket',
      'nmap','payload','shellforge','wordlist','xploit','simlab','irreport','filevault',
      'pkgdownloader','nexusconsole','nexuslauncher','settings2',
      'packetforge','httpforge','webrecon','osintel','hashlab','hashbench'
    ]
  },

  developer: {
    id: 'developer',
    name: 'NexHigh Linux — Developer',
    description: 'Full developer workstation: local tools, bridges, packages, kernel and VPN setup.',
    mode: 'developer',
    theme: 'dark',
    layout: 'hacker',
    wallpaper: 'nexhighmono3d',
    categories: ['Security','Network','Forensics','Investigation','Utilities','Games','System','Developer'],
    allow: ['learninglab','aiplugins'],
    deny: ['studentmode','teacherconsole','webfilter','questionbank','classreport',
      'sessionerrors','irreport','settings2','nexuslauncher','classroom']
  },

  education: {
    id: 'education',
    name: 'NexHigh Classroom — Education',
    description: 'Legacy combined classroom edition with consent-based tools and offline learning lab.',
    mode: 'education',
    theme: 'dark',
    layout: 'professional',
    wallpaper: 'nebula',
    categories: ['Education','Utilities','System'],
    allow: [
      'files','notepad','paint','calculator','calendar','charmap','magnifier','osk',
      'stickies','searchfiles','learninglab','localai','localworkspace','drivesync',
      'shutdown','mediahub','packages','academictools','aiplugins','questionbank',
      'classreport','sessionerrors','teacherconsole','terminal','controlcenter','classroom'
    ],
    deny: ['hostbridge','hostapps','devstudio','codeeditor','kernellab','vpnkit',
      'distrodownloader','heavydownloads','debiancompat','cloudidentity','passkeylab',
      'liveassistant','camera','soundrec','capture','clipboard','websocket','protonvpn',
      'nmap','payload','shellforge','wordlist','xploit','simlab','settings2','nexuslauncher']
  }
};
