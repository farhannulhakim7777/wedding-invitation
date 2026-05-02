// =======================
// FIREBASE IMPORT (CDN - tanpa npm)
// =======================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"

const firebaseConfig = {
  apiKey: "AIzaSyCaCATAbW59u6vnscjLctDgoIqUjSfK7-k",
  authDomain: "wedding-invitation-46a46.firebaseapp.com",
  projectId: "wedding-invitation-46a46",
  storageBucket: "wedding-invitation-46a46.firebasestorage.app",
  messagingSenderId: "960261539837",
  appId: "1:960261539837:web:9f912f951318681fd0fb94"
}

const app = initializeApp(firebaseConfig)
const db  = getFirestore(app)

// =======================
// GET NAMA TAMU
// =======================
const urlParams = new URLSearchParams(window.location.search)
const guest = urlParams.get('to') || 'Tamu Undangan'
document.getElementById('guestName').innerText = guest

// =======================
// OPENING
// =======================
const openBtn  = document.getElementById('openBtn')
const opening  = document.getElementById('opening')
const main     = document.getElementById('mainContent')
const music    = document.getElementById('music')
const musicBtn = document.getElementById('musicBtn')

openBtn.addEventListener('click', () => {
  opening.style.transition = 'opacity 1s ease, transform 1.2s ease'
  opening.style.opacity    = '0'
  opening.style.transform  = 'scale(1.06)'

  setTimeout(() => {
    opening.style.display = 'none'
    main.style.display    = 'block'

    music.volume = 0.6
    music.play().catch(() => {})

    startTyping()
    initReveal()
  }, 1000)
})

// =======================
// MUSIC CONTROL
// =======================
musicBtn.addEventListener('click', () => {
  if (music.paused) {
    music.play()
    musicBtn.querySelector('.music-icon').innerText = '♪'
  } else {
    music.pause()
    musicBtn.querySelector('.music-icon').innerText = '▶'
  }
})

// =======================
// TYPING EFFECT
// =======================
function startTyping () {
  const text = 'Romeo & Juliet'
  const el   = document.querySelector('.hero-names')
  if (!el) return

  let i = 0
  el.innerHTML = ''

  function type () {
    if (i < text.length) {
      el.innerHTML += text.charAt(i) === '&'
        ? '<span>&</span>'
        : text.charAt(i)
      i++
      setTimeout(type, i === 7 ? 400 : 90)
    }
  }

  setTimeout(type, 300)
}

// =======================
// SCROLL REVEAL
// =======================
function initReveal () {
  const reveals  = document.querySelectorAll('.reveal')
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('active')
    })
  }, { threshold: 0.12 })

  reveals.forEach(el => observer.observe(el))
}

// =======================
// COUNTDOWN
// =======================
const weddingDate = new Date('Dec 12, 2026 08:00:00').getTime()

function pad (n) { return String(n).padStart(2, '0') }

function updateCountdown () {
  const diff = weddingDate - Date.now()
  if (diff <= 0) {
    ;['cd-days','cd-hours','cd-mins','cd-secs'].forEach(id => {
      document.getElementById(id).innerText = '00'
    })
    return
  }
  document.getElementById('cd-days').innerText  = pad(Math.floor(diff / 86400000))
  document.getElementById('cd-hours').innerText = pad(Math.floor((diff % 86400000) / 3600000))
  document.getElementById('cd-mins').innerText  = pad(Math.floor((diff % 3600000) / 60000))
  document.getElementById('cd-secs').innerText  = pad(Math.floor((diff % 60000) / 1000))
}

updateCountdown()
setInterval(updateCountdown, 1000)

// =======================
// POPUP GIFT
// =======================
const giftBtn  = document.getElementById('giftBtn')
const popup    = document.getElementById('giftPopup')
const closeBtn = document.getElementById('closePopup')
const overlay  = popup.querySelector('.popup-overlay')

giftBtn.addEventListener('click', () => {
  popup.style.display = 'flex'
  document.body.style.overflow = 'hidden'
})

function closePopup () {
  popup.style.display = 'none'
  document.body.style.overflow = ''
}

closeBtn.addEventListener('click', closePopup)
overlay.addEventListener('click', closePopup)
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePopup() })

// =======================
// COPY REKENING
// =======================
window.copyRek = function (id) {
  const text = document.getElementById(id).innerText
  navigator.clipboard.writeText(text).then(() => {
    showToast('Nomor rekening berhasil disalin ✓')
  }).catch(() => {
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
    showToast('Nomor rekening berhasil disalin ✓')
  })
}

// =======================
// TOAST NOTIFICATION
// =======================
function showToast (msg) {
  let toast = document.getElementById('toast')
  if (!toast) {
    toast = document.createElement('div')
    toast.id = 'toast'
    toast.style.cssText = `
      position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
      background: #3b1f5e; color: #e8d5b0; padding: 12px 28px;
      font-family: 'Jost', sans-serif; font-size: 0.75rem; font-weight: 300;
      letter-spacing: 0.15em; z-index: 9999;
      opacity: 0; transition: opacity 0.4s ease; white-space: nowrap;
    `
    document.body.appendChild(toast)
  }
  toast.innerText = msg
  toast.style.opacity = '1'
  setTimeout(() => { toast.style.opacity = '0' }, 2500)
}

// =======================
// ESCAPE HTML
// =======================
function escapeHtml (str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// =======================
// WISHES — FIREBASE REALTIME
// =======================
const form  = document.getElementById('wishForm')
const list  = document.getElementById('wishList')
const stats = document.getElementById('stats')

// Dengarkan perubahan real-time dari Firestore
const q = query(collection(db, 'wishes'), orderBy('createdAt', 'desc'))

onSnapshot(q, snapshot => {
  list.innerHTML = ''
  let hadir = 0, tidak = 0

  snapshot.forEach(doc => {
    const item = doc.data()
    const card = document.createElement('div')
    card.classList.add('cardWish')
    card.innerHTML = `
      <h4>${escapeHtml(item.nama || '')}</h4>
      <small>${item.kehadiran === 'Hadir' ? '✓ Hadir' : '✗ Tidak Hadir'}</small>
      <p>${escapeHtml(item.pesan || '')}</p>
    `
    list.appendChild(card)
    item.kehadiran === 'Hadir' ? hadir++ : tidak++
  })

  const total = snapshot.size
  if (total > 0) {
    stats.innerHTML = `
      <span>✦ ${hadir} Hadir</span>
      &nbsp;·&nbsp;
      <span>${tidak} Tidak Hadir</span>
      &nbsp;·&nbsp;
      <span>${total} Ucapan</span>
    `
  }
})

// Kirim ucapan baru ke Firebase
form.addEventListener('submit', async e => {
  e.preventDefault()

  const nama      = document.getElementById('nama').value.trim()
  const pesan     = document.getElementById('pesan').value.trim()
  const kehadiran = document.getElementById('kehadiran').value

  if (!nama || !pesan) return

  const submitBtn = form.querySelector('button[type="submit"]')
  submitBtn.disabled = true
  submitBtn.innerText = 'Mengirim...'

  try {
    await addDoc(collection(db, 'wishes'), {
      nama,
      pesan,
      kehadiran,
      createdAt: serverTimestamp()
    })
    form.reset()
    showToast('Ucapan berhasil dikirim ♥')
  } catch (err) {
    console.error(err)
    showToast('Gagal mengirim, coba lagi.')
  } finally {
    submitBtn.disabled = false
    submitBtn.innerText = 'Kirim Ucapan ♥'
  }
})

// =======================
// SMOOTH SCROLL
// =======================
document.querySelectorAll("a[href^='#']").forEach(anchor => {
  anchor.addEventListener('click', e => {
    e.preventDefault()
    const target = document.querySelector(anchor.getAttribute('href'))
    if (target) target.scrollIntoView({ behavior: 'smooth' })
  })
})