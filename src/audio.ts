import type { Settings } from './storage'
const sounds: Record<string, number[]> = {
  menu: [430],
  start: [280, 490, 720],
  count: [480],
  go: [640, 880],
  complete: [520, 720],
  hit: [190, 130],
  xp: [650, 920],
  level: [440, 660, 880, 1040],
  claim: [480, 690, 960],
  win: [260, 520, 780, 1040],
  end: [620, 460, 340],
}
let context: AudioContext | undefined
let music: number | undefined
function notes(pitches: number[], volume: number, spacing = 0.085) {
  if (!context || context.state !== 'running') return
  const ctx = context
  pitches.forEach((pitch, i) => {
    const oscillator = ctx.createOscillator(),
      gain = ctx.createGain()
    const t = ctx.currentTime + i * spacing
    oscillator.type = 'sine'
    oscillator.frequency.value = pitch
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.019)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(t)
    oscillator.stop(t + 0.2)
  })
}
export function enableAudio() {
  try {
    context ??= new AudioContext()
    void context.resume().catch(() => {})
  } catch {
    /* Unsupported browser */
  }
}
export function sound(p: Settings, event: string, text?: string) {
  if (p.calm) return
  if (p.effects) notes(sounds[event] ?? sounds.menu, 0.077)
  if (p.vibration && ['complete', 'win', 'go'].includes(event))
    navigator.vibrate?.(30)
  if (text && p.speech && 'speechSynthesis' in window) {
    const voice = speechSynthesis
      .getVoices()
      .find((v) => /^(nb|nn|no)(-|_|$)/i.test(v.lang) && v.localService)
    if (voice) {
      speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = 0.9
      speechSynthesis.speak(utterance)
    }
  }
}
export function background(p: Settings) {
  if (music) window.clearInterval(music)
  if (!p.speech || p.calm) window.speechSynthesis?.cancel()
  if (p.music && !p.calm) {
    let i = 0
    const scale = [130.81, 196, 261.63, 293.66, 220, 196, 164.81, 196]
    music = window.setInterval(() => {
      if (!document.hidden) notes([scale[i++ % scale.length]], 0.033)
    }, 480)
  }
  return () => {
    if (music) window.clearInterval(music)
  }
}
