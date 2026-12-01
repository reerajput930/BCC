// Where the chat widget gets its answers: called with { text, quickReply, context } and resolves
// to { replies: [{ text, link?, handoff?, suggestions?, fallback? }], context }. The answers are
// worked out in the browser (src/chatbot/). Only a finished catering request or complaint leaves
// the browser, to be emailed to the team. The widget sends `context` back with the next message,
// so follow-ups like "how much is it?" and the guided questions work.
import { afterSubmit, conversationReply } from './chatbot/intake.js'
import { liveMenuReady } from './chatbot/liveMenu.js'

// Starts loading our current menu from Wolt (the chat window calls this when it opens)
export const prepareReplies = () => liveMenuReady()

// "typing…" lasts a little longer for longer replies, like a person typing
export const typingTime = (text) => Math.min(450 + text.length * 8, 1600)

export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)))

// The email's reference, or null if it couldn't be sent
async function sendLead(lead) {
  try {
    const response = await fetch('/.netlify/functions/chat-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    })
    if (!response.ok) return null
    const { reference } = await response.json()
    return reference ?? null
  } catch {
    return null
  }
}

export async function getReply({ text, quickReply, context = {} }) {
  await liveMenuReady()
  const turn = conversationReply({ text, quickReply, context })
  if (turn.submit) return afterSubmit(turn, await sendLead(turn.submit))
  // A natural typing time before the reply shows
  await pause(typingTime(turn.replies[0].text))
  return turn
}
