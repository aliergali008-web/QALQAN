/**
 * MediaRecorder push-to-talk helper for the F3 call agent.
 *
 * Mic permission denial, an unsupported browser, or any device failure must
 * never throw — demo call turns have to advance without audio regardless.
 * `start()` swallows every failure; `stop()` resolves `null` when there is
 * nothing usable to send.
 */

export interface Recorder {
  start: () => Promise<void>
  stop: () => Promise<Blob | null>
}

export function createRecorder(): Recorder {
  let mediaRecorder: MediaRecorder | null = null
  let stream: MediaStream | null = null
  let chunks: Blob[] = []

  function releaseStream(): void {
    stream?.getTracks().forEach((track) => track.stop())
    stream = null
  }

  async function start(): Promise<void> {
    chunks = []
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data)
      }
      recorder.start()
      mediaRecorder = recorder
    } catch {
      // Permission denied, no mic, or getUserMedia unsupported — stop() will
      // simply resolve null and the turn is sent without audio.
      releaseStream()
      mediaRecorder = null
    }
  }

  function stop(): Promise<Blob | null> {
    const recorder = mediaRecorder
    if (!recorder || recorder.state === 'inactive') {
      releaseStream()
      mediaRecorder = null
      return Promise.resolve(null)
    }
    return new Promise((resolve) => {
      recorder.onstop = () => {
        const blob = chunks.length > 0 ? new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }) : null
        releaseStream()
        mediaRecorder = null
        resolve(blob)
      }
      try {
        recorder.stop()
      } catch {
        releaseStream()
        mediaRecorder = null
        resolve(null)
      }
    })
  }

  return { start, stop }
}
