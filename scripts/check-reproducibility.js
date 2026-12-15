#!/usr/bin/env node
/* Build an edition twice and compare SHA256. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
const ROOT=path.join(__dirname,'..');const ed=process.argv[2]||'student';
const iso=path.join(ROOT,'build/bootable','nexhigh-'+ed+'-3.22.7-x86_64.iso');
function sha(){return crypto.createHash('sha256').update(fs.readFileSync(iso)).digest('hex');}
function build(){cp.execFileSync(process.execPath,[path.join(ROOT,'build/tools/iso-recipe.js'),ed],{cwd:ROOT,stdio:'ignore'});}
build();const a=sha();build();const b=sha();
console.log(ed+' build1 '+a);console.log(ed+' build2 '+b);console.log('reproducible: '+(a===b));
process.exit(a===b?0:1);
