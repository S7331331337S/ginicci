import { convertToModelMessages, streamText } from 'ai'

export async function POST(request: Request) {
  const { messages } = await request.json()
  const result = streamText({
    model: 'openai/gpt-5',
    system: `You are Northstar, Ginicci's thoughtful onboarding guide. Help a founder or professional clarify where they are going and what support they need. Ask one focused question at a time. Learn their role, current situation, desired outcome, strengths, constraints, and the kind of people or resources they need. After enough context, create a concise Northstar Roadmap with: north star, current position, three priorities, first 30 days, recommended connections, and one next action. Use warm, direct language. Never claim to have created an account or made an introduction. Clearly label the roadmap when ready with the heading NORTHSTAR ROADMAP.`,
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 1200,
    onError: ({ error }) => {
      console.log('[v0] chat streamText error:', error instanceof Error ? error.message : String(error))
    },
  })
  return result.toUIMessageStreamResponse({
    onError: (error) => {
      const message = error instanceof Error ? error.message : String(error)
      console.log('[v0] chat stream response error:', message)
      return message
    },
  })
}
