/* NexHigh in-desktop help: concise orientation plus full bundled guides. */
(() => {
  const sections=[
    ['Start here','NexHigh Fork is an x86-64 Alpine live system with a browser desktop. The browser desktop is separate from native Linux tools. Boot/login credentials are shown by the image; change defaults before network use. Live-session files may disappear at reboot, so export important work.'],
    ['Tools and authorization','Registry names do not guarantee installed executables. Browser tools, explainers, and native tools have different capability tiers. Only test systems you own or have written permission to assess. Active host checks require the local token-protected bridge and an explicit authorized IPv4 scope.'],
    ['AI and skills','Rules mode works offline. Optional WebGPU Qwen2.5 0.5B, 1.5B, and 3B models download only after approval; weights are not in this ISO. They need WebGPU and roughly 1–3 GB device memory. Skills guide answers but cannot run commands or inspect private files. Review model output.'],
    ['Games and downloads','Nine built-in games work offline. Game Library accepts browser HTML/JS files after confirmation. Alpine package downloads require a network connection and use temporary live-session storage unless you save/export data. Windows .exe files do not run natively in Alpine.'],
    ['Nexus','The bundled Nexus runtime is Windows x64 and launches on Windows through the approved Host Bridge. This Alpine ISO has no compatible Linux Nexus runtime. The companion page works in a browser; its model cache is separate.'],
    ['Developer notes','Source is organized under app/js, app/css, scripts, build/recipes, build/tools, and docs. App modules register in NX.apps and must be added to index.html and both ISO asset lists. Commands must state real capability, bound input/work, avoid shell-string execution, and include denial-path checks.']
  ];
  function mount(body){
    const root=el('div',{class:'app'});
    root.appendChild(el('div',{class:'card'},el('h2',{},'NexHigh Fork Handbook'),el('div',{class:'dim'},'Student, Developer, Education editions - user and developer reference')));
    sections.forEach(([title,text])=>root.appendChild(el('details',{class:'card',open:false},
      el('summary',{},title),el('p',{style:'white-space:pre-wrap;line-height:1.65;margin-top:8px'},text))));
    const paths=el('div',{class:'card'},el('h3',{},'Full guides in the live image'),
      el('p',{},'/opt/nexhigh/USER-GUIDE.md'),
      el('p',{},'/opt/nexhigh/DEVELOPER-GUIDE.md'),
      el('p',{},'Additional topic guides are stored under /opt/nexhigh/ and linked from the project README.'));
    root.appendChild(paths);body.appendChild(root);
  }
  NX.apps.handbook={name:'NexHigh Fork Handbook',icon:'book',cat:'System',desc:'user and developer guide',mount};
})();
