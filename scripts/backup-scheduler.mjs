import { spawn } from "node:child_process";
const hours = Math.max(1, Number(process.env.BACKUP_INTERVAL_HOURS || 24));
const run = () => { const task=spawn(process.platform==="win32"?"npm.cmd":"npm",["run","db:backup"],{stdio:"inherit"});task.on("exit",code=>{if(code)console.error(`Backup task exited with ${code}`)}); };
run();
setInterval(run,hours*60*60*1000);
