import {existsSync,cpSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
if(!existsSync('../notes/validate.mjs'))throw Error('请把 oxygenbytes/notes 检出到站点同级目录 ../notes')
execFileSync(process.execPath,['validate.mjs'],{cwd:'../notes',stdio:'inherit'})
// This folder only holds generated copies of the public knowledge base images.
rmSync('public/assets',{recursive:true,force:true})
if(existsSync('../notes/assets'))cpSync('../notes/assets','public/assets',{recursive:true})
