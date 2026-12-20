'use strict'

const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const ui = {
  header: one('#masthead'), menu: one('#menu'), nav: one('#main-nav'),
  projects: one('#projects'), history: one('#history'), scene: one('#scene'),
  viewer: one('#viewer'), video: one('#video'), feature: one('#feature'),
  lightbox: one('#lightbox'), large: one('#large-image'), stage: one('.large-stage')
}
const state = {
  en: new URLSearchParams(location.search).get('lang') === 'en',
  cover: 0, activeFilter: 'all', project: 0, still: 0, chapter: -1
}

const language = pair => pair[state.en ? 1 : 0]
const t = (zh, en) => state.en ? en : zh
const z = value => String(value).padStart(2,'0')
const still = slug => 'assets/stills/' + slug + '.webp'
const thumb = (slug, size) => 'assets/thumbs/' + slug + '-' + size + '.webp'
const at = project => project.frame / film.fps
const time = project => z(Math.floor(at(project) / 60)) + ':' + z(Math.floor(at(project) % 60))

function el(tag, cls, text) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text !== undefined) node.textContent = text
  return node
}

function icon(id) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const path = document.createElementNS(ns, 'use')
  svg.setAttribute('class','ico')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('href','#i-' + id)
  svg.append(path)
  return svg
}

function button(cls, label, action) {
  const control = el('button',cls)
  control.type = 'button'
  control.setAttribute('aria-label', label)
  control.addEventListener('click',action)
  return control
}

// The hero is manually controlled. Do not fetch a video or cycle artwork on entry.
function makeCoverButtons() {
  const bar = one('#slides')
  bar.replaceChildren()
  film.covers.forEach(([key, slug], i) => {
    const title = language(film.shots[key].title)
    const control = button('frame', t('封面 · ','Cover · ') + title, () => changeCover(i))
    control.title = title
    control.setAttribute('aria-pressed', String(state.cover === i))
    const img = el('img')
    img.alt = ''
    img.src = thumb(slug,256)
    control.append(img)
    bar.append(control)
  })
  updateCaption()
}

function updateCaption() {
  const [key] = film.covers[state.cover]
  one('#frame-no').textContent = z(state.cover+1)
  one('#frame-caption').textContent = language(film.shots[key].title)
  all('#slides button').forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === state.cover)))
}

let coverRequest = 0
async function changeCover(index) {
  const req = ++coverRequest
  const [,slug] = film.covers[index]
  state.cover = index
  updateCaption()
  let picture = ui.scene.querySelector('[data-scene="' + slug + '"]')
  if (!picture) {
    picture = el('picture','scene-image')
    picture.dataset.scene = slug
    const img = el('img')
    img.src = still(slug)
    img.alt = ''
    picture.append(img)
    ui.scene.append(picture)
  }
  try { await picture.querySelector('img').decode() } catch {
    if (req === coverRequest) {
      state.cover = film.covers.findIndex(([,img]) => img === one('.scene-image.showing').dataset.scene)
      updateCaption()
    }
    return
  }
  if (req !== coverRequest) return
  all('.scene-image').forEach(p => p.classList.toggle('showing',p === picture))
}
one('.scene-image').dataset.scene = film.covers[0][1]
one('#next-scene').addEventListener('click', () => changeCover((state.cover + 1) % film.covers.length))
one('#slides').addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  e.preventDefault()
  const n = film.covers.length
  const index = (state.cover + (e.key === 'ArrowRight' ? 1 : -1) + n) % n
  changeCover(index)
  all('.frame')[index].focus()
})

function renderCards() {
  ui.projects.replaceChildren()
  film.shots.forEach((project,i) => {
    const title = language(project.title)
    const card = el('article','project')
    card.dataset.type = project.type
    card.dataset.project = project.id
    const frame = el('div','shot')
    const img = el('img')
    img.alt = title
    img.loading = 'lazy'
    img.decoding = 'async'
    img.sizes = '(max-width:700px) 90vw, (max-width:980px) 44vw, 30vw'
    const width = ({'abbey':4096,'berlin-corner':2160,'yard':2240,'container-title':1672,'terrain':1600})[project.cover] || 1920
    img.srcset = thumb(project.cover,896) + ' 896w, ' + still(project.cover) + ' ' + width + 'w'
    img.src = thumb(project.cover,896)
    const play = button('project-time', t('播放片段 · ','Play chapter · ') + title + ' ' + time(project),() => playReel(at(project)))
    play.append(icon('play'),el('span','',t(time(project) + ' 起','From ' + time(project))))
    frame.append(img,play)
    const text = el('div','project-content')
    const wrap = el('div')
    const heading = el('h3')
    const details = button('project-title',t('查看项目 · ','View project · ') + title, () => showProject(i))
    details.textContent = title
    details.setAttribute('aria-haspopup','dialog')
    heading.append(details)
    const meta = el('p','project-meta')
    meta.append(el('span','',project.tool),el('i'),el('span','',language(project.category)))
    wrap.append(heading,meta)
    text.append(wrap,icon('open'))
    card.append(frame,text)
    ui.projects.append(card)
  })
  filterProjects(state.activeFilter)
}

function filterProjects(type) {
  state.activeFilter = type
  ui.projects.dataset.filter = type
  all('.filters button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.filter === type)))
  all('.project').forEach(card => {
    card.hidden = type !== 'all' && type !== card.dataset.type
    card.querySelector('img').sizes = '(max-width:700px) 90vw, (max-width:980px) 44vw, ' + (type === 'all' ? '30vw' : '44vw')
  })
}
all('.filters button').forEach(btn => btn.addEventListener('click',() => filterProjects(btn.dataset.filter)))

function renderExperience() {
  const expanded = [...ui.history.children].map(item => item.open)
  ui.history.replaceChildren()
  workHistory.forEach((job,i) => {
    const item = el('details')
    const heading = el('summary')
    item.open = expanded[i] ?? (i === 0)
    const period = job.since + ' – ' + (job.until || t('至今','Present'))
    heading.append(el('span','date',period), el('span','company',language(job.name)), el('span','position',language(job.role)), el('span','plus'))
    item.append(heading,el('p','',language(job.copy)))
    ui.history.append(item)
  })
}

function displayDialog(mode, meta, title) {
  ui.viewer.dataset.mode = mode
  one('#viewer-meta').textContent = meta
  one('#viewer-title').textContent = title
  one('.player-panel').hidden = mode !== 'reel'
  one('.project-panel').hidden = mode !== 'project'
  if (!ui.viewer.open) ui.viewer.showModal()
  ui.viewer.scrollTop = 0
  ui.viewer.querySelector('.close').focus({preventScroll:true})
}

function showProject(index) {
  state.project = index
  const project = film.shots[index]
  displayDialog('project', project.tool + '  ·  ' + language(project.category), language(project.title))
  one('#project-body').textContent = language(project.description)
  one('.chapter-play .runtime').textContent = time(project)
  const ticks = one('.ticks')
  ticks.replaceChildren()
  project.stills.forEach((row,i) => {
    const caption = language(row.slice(1))
    const b = button('',caption,() => setImage(i))
    b.title = caption
    ticks.append(b)
  })
  setImage(0)
}

function setImage(index) {
  const images = film.shots[state.project].stills
  state.still = (index + images.length) % images.length
  const [slug,zh,en] = images[state.still]
  ui.feature.src = still(slug)
  ui.feature.alt = t(zh,en)
  one('#image-caption').replaceChildren(el('span','still-count',z(state.still+1) + ' / ' + z(images.length)), t(zh,en))
  all('.ticks button').forEach((b,i) => b.setAttribute('aria-pressed', String(i === state.still)))
}

one('.previous').addEventListener('click', () => setImage(state.still-1))
one('.following').addEventListener('click', () => setImage(state.still+1))
const zoomButton = one('#zoom-toggle')
function showOriginal(src,caption) {
  one('#large-title').textContent = caption
  one('#image-size').textContent = ''
  one('#large-status').textContent = t('正在加载高清图…','Loading full image…')
  zoomButton.disabled = true
  zoomButton.textContent = t('原始尺寸','Actual size')
  zoomButton.setAttribute('aria-pressed','false')
  ui.large.alt = caption
  ui.large.hidden = true
  ui.stage.classList.remove('zoomed')
  ui.large.src = src
  ui.lightbox.showModal()
  ui.stage.scrollTo(0,0)
}
ui.large.addEventListener('load',() => {
  one('#large-status').textContent = ''
  one('#image-size').textContent = ui.large.naturalWidth + ' × ' + ui.large.naturalHeight
  ui.large.hidden = false
  zoomButton.disabled = false
})
ui.large.addEventListener('error',() => {
  one('#large-status').textContent = t('高清图未能加载，请关闭后重试。','Image unavailable. Close and try again.')
})
one('.view-image').addEventListener('click',() => showOriginal(ui.feature.src, ui.feature.alt))
function toggleSize(pointer) {
  if (zoomButton.disabled) return
  const rect = ui.large.getBoundingClientRect()
  const px = pointer?.clientX ?? ui.stage.clientWidth/2
  const py = pointer?.clientY ?? ui.stage.clientHeight/2
  const u = (px - rect.left) / rect.width
  const v = (py - rect.top) / rect.height
  const actual = ui.stage.classList.toggle('zoomed')
  zoomButton.setAttribute('aria-pressed',String(actual))
  zoomButton.textContent = actual ? t('适应屏幕','Fit screen') : t('原始尺寸','Actual size')
  if (actual) ui.stage.scrollTo(Math.round(ui.large.clientWidth*u - px),Math.round(ui.large.clientHeight*v - py))
  else ui.stage.scrollTo(0,0)
}
zoomButton.addEventListener('click', () => toggleSize())
let pan = null
let moved = false
ui.large.addEventListener('pointerdown',e => {
  moved = false
  if (!ui.stage.classList.contains('zoomed') || e.pointerType !== 'mouse' || e.button !== 0) return
  pan = { x:e.clientX,y:e.clientY, left:ui.stage.scrollLeft, top:ui.stage.scrollTop }
  ui.large.setPointerCapture(e.pointerId)
})
ui.large.addEventListener('pointermove',e => {
  if (!pan) return
  const dx = pan.x-e.clientX
  const dy = pan.y-e.clientY
  if (!moved && Math.abs(dx)+Math.abs(dy)<4) return
  moved = true
  ui.stage.scrollTo(pan.left+dx,pan.top+dy)
})
ui.large.addEventListener('lostpointercapture',() => { pan = null })
ui.lightbox.addEventListener('close',() => {
  pan = null
  moved = false
})
ui.large.addEventListener('click',e => {
  if (!moved) toggleSize(e)
  moved = false
})
ui.stage.addEventListener('click',e => {
  if (e.target === ui.stage) ui.lightbox.close()
})
ui.viewer.addEventListener('keydown', e => {
  if (ui.viewer.dataset.mode !== 'project') return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    setImage(state.still + (e.key === 'ArrowRight' ? 1 : -1))
  }
})
let touch
one('.artboard').addEventListener('touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null }, {passive:true})
one('.artboard').addEventListener('touchend', e => {
  if (!touch) return
  const dx = e.changedTouches[0].clientX - touch.clientX
  const dy = e.changedTouches[0].clientY - touch.clientY
  if (Math.abs(dx)>45 && Math.abs(dx) > Math.abs(dy)*2) setImage(state.still + (dx < 0 ? 1 : -1))
  touch = null
}, {passive:true})

function renderChapters() {
  const timeline = one('#chapters')
  timeline.replaceChildren()
  film.shots.forEach(project => {
    const name = language(project.title)
    const btn = button('chapter', time(project) + ' ' + name, () => jump(at(project)))
    btn.append(el('span','chapter-time',time(project)), el('span','',name))
    timeline.append(btn)
  })
}

function markChapter(seconds) {
  let i = 0
  for (let j=1; j<film.shots.length; j++) {
    if (seconds + .0001 < at(film.shots[j])) break
    i = j
  }
  if (i === state.chapter) return
  state.chapter = i
  all('.chapter').forEach((btn,k) => {
    if (k === i) btn.setAttribute('aria-current','true')
    else btn.removeAttribute('aria-current')
  })
}

// Direct MP4 for double-click local previews. The static site serves a stream copy
// of the same encoded samples, so GitHub only handles small, seekable segments.
let requestedTime = null
let hls = null
let activeSource = false
let lastJump = 0
const localFile = location.protocol === 'file:'
function attachReel(start) {
  activeSource = true
  if (localFile) {
    ui.video.src = film.file
  } else if (window.Hls && Hls.isSupported()) {
    const player = new Hls({
      startPosition: start,
      capLevelToPlayerSize: false,
      maxBufferLength: 18,
      backBufferLength: 18,
      enableWorker: true
    })
    hls = player
    player.on(Hls.Events.ERROR, (_,data) => {
      if (player === hls && data.fatal) one('#play-error').hidden = false
    })
    player.loadSource(film.stream)
    player.attachMedia(ui.video)
  } else if (ui.video.canPlayType('application/vnd.apple.mpegurl')) {
    ui.video.src = film.stream
  } else {
    activeSource = false
    one('#play-error').hidden = false
  }
}
function detachReel() {
  if (!activeSource) return
  activeSource = false
  requestedTime = null
  ui.video.pause()
  const old = hls
  hls = null
  if (old) old.destroy()
  ui.video.removeAttribute('src')
  ui.video.load()
}
function jump(seconds) {
  one('#play-error').hidden = true
  markChapter(seconds)
  requestedTime = seconds
  lastJump = seconds
  if (!activeSource) attachReel(seconds)
  if (!activeSource) return
  if (ui.video.readyState >= 1 || !hls) ui.video.currentTime = seconds
  if (ui.video.readyState >= 1) requestedTime = null
  ui.video.play().catch(e => {
    if (activeSource && e.name !== 'AbortError' && e.name !== 'NotAllowedError') one('#play-error').hidden = false
  })
}

function playReel(seconds) {
  ui.video.poster = seconds === 0 ? (one('.scene-image[data-scene="rose"] img').currentSrc || 'assets/cover.jpg') :
    thumb((film.shots.find(shot => at(shot) === seconds) || film.shots[0]).cover,896)
  displayDialog('reel', '4K  /  30 FPS   ·   ' + film.runtime,t('李宇尧 · 作品集','Li Yuyao · Showreel'))
  jump(seconds)
}
one('[data-reel]').addEventListener('click',() => playReel(0))
one('.chapter-play').addEventListener('click',() => playReel(at(film.shots[state.project])))
ui.video.addEventListener('loadedmetadata',() => {
  if (requestedTime !== null && Math.abs(ui.video.currentTime-requestedTime) > .025) ui.video.currentTime = requestedTime
  requestedTime = null
})
ui.video.addEventListener('timeupdate', () => {
  if (ui.viewer.open && requestedTime === null) markChapter(ui.video.currentTime)
})
ui.video.addEventListener('error', () => {
  if (activeSource) one('#play-error').hidden = false
})
one('#retry-video').addEventListener('click', () => {
  detachReel()
  jump(lastJump)
})
ui.viewer.addEventListener('close',detachReel)
all('dialog .close').forEach(btn => btn.addEventListener('click',() => btn.closest('dialog').close()))
ui.viewer.addEventListener('click',e => {
  if (e.target !== ui.viewer) return
  const r = ui.viewer.getBoundingClientRect()
  if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) ui.viewer.close()
})

let copyNotice
function clearCopyNotice() {
  clearTimeout(copyNotice)
  one('#copy-result').textContent = ''
  all('[data-copy].copied').forEach(btn => {
    btn.classList.remove('copied')
    btn.replaceChildren(icon('copy'))
  })
}
async function copyContact(event) {
  const btn = event.currentTarget
  const key = btn.dataset.copy
  const value = document.getElementById(key).textContent.trim()
  const wechat = key === 'wechat'
  clearCopyNotice()
  let ok = false
  try {
    await navigator.clipboard.writeText(value)
    ok = true
  } catch {
    const txt = el('textarea')
    txt.value = value
    txt.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;'
    document.body.append(txt)
    txt.select()
    try { ok = document.execCommand('copy') } catch {}
    txt.remove()
    btn.focus({preventScroll:true})
  }
  if (ok) {
    btn.classList.add('copied')
    btn.replaceChildren(icon('check'))
    one('#copy-result').textContent = wechat ? t('微信号已复制','WeChat number copied') : t('邮箱已复制','Email copied')
  } else {
    one('#copy-result').textContent = wechat ? t('请选中微信号复制','Select the WeChat number to copy it') : t('请选中邮箱地址复制','Select the email address to copy it')
  }
  copyNotice = setTimeout(clearCopyNotice,ok ? 2400 : 5000)
}
all('[data-copy]').forEach(btn => btn.addEventListener('click',copyContact))

function menu(open) {
  ui.header.classList.toggle('expanded',open)
  ui.menu.setAttribute('aria-expanded', String(open))
  ui.menu.querySelector('use').setAttribute('href',open ? '#i-x' : '#i-menu')
}
ui.menu.addEventListener('click',() => menu(ui.menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => {
  if (!ui.header.classList.contains('expanded')) return
  const path = e.composedPath()
  if (!path.includes(ui.header) || path.some(item => item instanceof HTMLAnchorElement)) menu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ui.header.classList.contains('expanded')) {
    menu(false)
    ui.menu.focus()
  }
})
const anchors = all('#main-nav a')
const sections = anchors.map(link => one(link.hash))
function updateNav() {
  ui.header.classList.toggle('scrolled', window.scrollY > 24)
  const pos = Math.max(105,window.innerHeight*.26)
  let index = 0
  sections.forEach((section,i) => { if (section.getBoundingClientRect().top <= pos) index = i })
  if (Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight-2) index = sections.length-1
  anchors.forEach((link,i) => {
    if (i === index) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
let scrollFrame = false
window.addEventListener('scroll',() => {
  if (!scrollFrame) {
    requestAnimationFrame(() => { updateNav(); scrollFrame=false })
    scrollFrame = true
  }
},{passive:true})
window.addEventListener('resize',() => {
  if (innerWidth > 800 && ui.header.classList.contains('expanded')) menu(false)
  updateNav()
})

function render() {
  clearCopyNotice()
  document.documentElement.lang = t('zh-CN','en')
  document.title = t('李宇尧 | AI 技术美术 · 作品集','Li Yuyao | AI Technical Artist')
  all('[data-en]').forEach(node => {
    if (!node.dataset.zh) node.dataset.zh = node.textContent
    node.textContent = t(node.dataset.zh,node.dataset.en)
  })
  all('[data-label-en]').forEach(node => {
    if (!node.dataset.labelZh) node.dataset.labelZh = node.getAttribute('aria-label')
    node.setAttribute('aria-label',t(node.dataset.labelZh,node.dataset.labelEn))
  })
  state.chapter = -1
  one('[data-reel] .runtime').textContent = film.runtime
  makeCoverButtons()
  renderCards()
  renderChapters()
  renderExperience()
  updateNav()
}
one('#language').addEventListener('click', () => {
  const anchor = anchors.find(link => link.hasAttribute('aria-current'))
  const target = anchor ? one(anchor.hash) : null
  const previousY = target?.getBoundingClientRect().top
  state.en = !state.en
  render()
  if (target) window.scrollBy({top:target.getBoundingClientRect().top-previousY,behavior:'instant'})
  try {
    const url = new URL(location.href)
    if (state.en) url.searchParams.set('lang','en')
    else url.searchParams.delete('lang')
    history.replaceState(null,'',url)
  } catch {}
})
render()
