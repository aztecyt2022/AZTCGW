/* Edit this file to update the catalogue. Use actual HTTPS release links or relative file paths.
   Leave url empty until a file is approved for publication. */
window.AZTEC = {
  giveawayApi: '', // Set to the deployed HTTPS Workers origin.
  releaseRepo: 'aztecyt2022/AZTCGW',
  socials: [
    { name: 'GitHub', url: 'https://github.com/aztecyt2022' },
    { name: 'YouTube', url: 'https://www.youtube.com/@AztecModding2026/videos' },
    { name: 'Discord', url: 'https://discord.gg/RK2Ba2Mfbj' }
  ],
  updates: [
    {type:'changelog', date:'2026-12-11', title:'Website V1.32', text:'Refreshed R3D AC1D featured artwork and added three V1.60 interface previews; retained original appearance concepts.'},
    {type:'changelog', date:'2026-12-11', title:'Website V1.31', text:'Removed retired projects from the public catalogue, download centre and release feed.'},
    {type:'changelog', date:'2026-12-08', title:'Website V1.30', text:'Added giveaways, four entry methods, locked server records, numeric IDs and private NameKey receipts.'},
    {type:'announcement', date:'2026-12-08', title:'Welcome to Aztec Modding', text:'One destination for R3D AC1D, PS4 homebrew and project news. Follow the community channels for future releases.', pinned:true},
    {type:'changelog', date:'2026-12-08', title:'Website V1.20', text:'Added R3D AC1D appearance gallery: ten interface concepts, colour palettes, logo previews and appearance settings mockup.'},
    {type:'changelog', date:'2026-12-08', title:'Website V1.10', text:'GitHub release catalogue, file details, version history, automatic Pages deployment, community links and filtered news feed.'},
    {type:'changelog', date:'2026-12-08', title:'Website V1.00', text:'Initial project directory, download catalogue, theme selection and responsive navigation.'},
    {type:'development', date:'2026-12-08', title:'Black Ops menu version references', text:'Black Ops II MP 3.57 / ZM 0.82 and Black Ops MP 0.84 / ZM 0.86. Public files are pending.'}
  ],
  projects: [
    {id:'r3d-loader', name:'R3D AC1D · M0D L0AD3R', category:'r3d', version:'—', kind:'PS4 application', description:'Multi-game mod loader and manager.', url:''},
    {id:'bo2-mp', name:'Black Ops II · Multiplayer', category:'r3d', version:'3.57', kind:'MP menu', description:'Multiplayer menu development.', url:'', game:'BLACK OPS II', mode:'MULTIPLAYER'},
    {id:'bo2-zm', name:'Black Ops II · Zombies', category:'r3d', version:'0.82', kind:'ZM menu', description:'Zombies menu development.', url:'', game:'BLACK OPS II', mode:'ZOMBIES'},
    {id:'bo1-mp', name:'Black Ops · Multiplayer', category:'r3d', version:'0.84', kind:'MP menu', description:'Multiplayer menu development.', url:'', game:'BLACK OPS', mode:'MULTIPLAYER'},
    {id:'bo1-zm', name:'Black Ops · Zombies', category:'r3d', version:'0.86', kind:'ZM menu', description:'Zombies menu development.', url:'', game:'BLACK OPS', mode:'ZOMBIES'},
    {id:'orbiz', name:'ORBIZ OSM', category:'homebrew', version:'1.09', kind:'Interface', icon:'▦', description:'An experimental PS4 homebrew interface and application hub.', url:''},
    {id:'fan', name:'PS4 Fan Utilities', category:'homebrew', version:'—', kind:'System utility', icon:'✳', description:'Fan threshold and cooling utility development.', url:''}
  ]
};
