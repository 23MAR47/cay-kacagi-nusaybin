const fs = require('fs')
const path = require('path')
const esbuild = require('esbuild')

const read = f => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')
const uri = f =>
  'data:' +
  ({ png:'image/png',jpg: 'image/jpeg', woff2: 'font/woff2', wav: 'audio/wav', mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4' }[
    f.split('.').pop()
  ] || 'application/octet-stream') +
  ';base64,' +
  fs.readFileSync(f).toString('base64')

const data={heads:read('assets/heads.json')}
for (const f of fs.readdirSync('assets')) {
 if(/^(turbo_motor|triportor)\.gltf$/.test(f))continue
  if (f.endsWith('gltf')) {
    const g = JSON.parse(read('assets/' + f))
    for (const a of [...(g.buffers || []), ...(g.images || [])]) a.uri = uri('assets/' + a.uri)
    data[f] = JSON.stringify(g)
  } else if (/jpg|hdr|png/.test(f)) {
    data[f] = uri('assets/' + f)
  }
}

const folder = 'ses-efektleri/'
const files = fs.readdirSync(folder).filter(f => /\.(mp3|wav|ogg|m4a)$/i.test(f))
for (const [k, re] of Object.entries({
  duduk: /duduk|whistle/,
  siren: /siren/,
  muzik: /muzik|music|background|bgm/,
  adim: /adim|kosma|footstep|running/,
  toplama: /topla|collect|pickup|coin/,
})) {
  const file =
    files.find(f => re.test(f.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) || 'yedek/' + k + '.wav'
  data[k] = uri(folder + file)
}

for (const key of ['carsi', 'ova', 'gece', 'motorSong']) {
  data[key] = uri(folder + 'aksiyon/' + (key === 'motorSong' ? 'Kaçaxçine' : key) + '.mp3')
}

const js = esbuild.buildSync({
  stdin: {
    contents: read('game.js').replace('// VEHICLE_MODELS',()=>read('vehicles.js'))
      .replace('// MUSIC_MODULE', () => read('music.js'))
      .replace('// AD_MODULE', () => read('banner.js') + '\n' + read('advertising.js'))
      .replace('// DISTRICT_MODELS', () => read('districts.js') + '\n' + read('fronts.js') + '\n' + read('routes.js')),
    resolveDir: process.cwd(),
    sourcefile: 'game.js',
  },
  bundle: true,
  minify: true,
  write: false,
  define: { ASSETS: JSON.stringify(data) },
}).outputFiles[0].text

const game = read('page.html')
  .replace('<script>GAMECODE', () => read('offer.html') + read('route-ui.html') + read('garage-ui.html') + '<script>GAMECODE')
  .replace(/FONT-(latin-ext|latin)/g, (_, l) =>
    uri('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-' + l + '-900-italic.woff2')
  )
  .replace('GAMECODE', () => js.replace(/<\/script/gi, '<\\/script'))

let adConfig = { contact: '05539771647', slots: Array(12).fill(null) }
if (fs.existsSync('Nusaybin-Ilan.json')) {
  const raw = JSON.parse(read('Nusaybin-Ilan.json'))
  adConfig = {
    contact: typeof raw.contact === 'string' ? raw.contact : '05539771647',
    slots: Array.from({ length: 12 }, (_, i) => {
      const a = raw.slots && raw.slots[i]
      return a && a.enabled && a.name && a.name.trim() ? a : null
    }),
  }
}

const html = game.replace('AD_CONFIG', () => JSON.stringify(adConfig).replaceAll('<', '\\u003c'))

fs.mkdirSync('public', { recursive: true })
fs.writeFileSync(path.join('public', 'index.html'), html)
console.log('Built public/index.html (' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MB)')
