import { formatMemoryBlock, listRecentMemories, recall } from "@/lib/northstar/memory"
import { formatSkillsBlock, listUserSkills } from "@/lib/northstar/skills"
import { listWorkspaceFiles } from "@/lib/northstar/files"
import { listTodos } from "@/lib/northstar/todos"
import { loadProfile } from "@/lib/northstar/profile"
import { buildRuntimeInstructions } from "@/lib/northstar/prompt"
import type { NorthstarTodo } from "@/lib/northstar/todos"

export async function buildNorthstarContext(input: {
  userId: string
  userName?: string
  query: string
  milestoneTodo?: NorthstarTodo | null
}) {
  const [profile, memories, recent, skills, files, todos] = await Promise.all([
    loadProfile(input.userId),
    input.query ? recall(input.userId, input.query, 8) : Promise.resolve([]),
    listRecentMemories(input.userId, 6),
    listUserSkills(input.userId),
    listWorkspaceFiles(input.userId),
    listTodos(input.userId),
  ])

  const merged = [...memories]
  for (const memory of recent) {
    if (!merged.some((item) => item.id === memory.id)) merged.push(memory)
  }

  const profileBlock = profile
    ? [
        profile.displayName && `Name: ${profile.displayName}`,
        profile.publicName && `Public name: ${profile.publicName}`,
        profile.role && `Role: ${profile.role}`,
        profile.website && `Website: ${profile.website}`,
        profile.trueSelf && `True self: ${profile.trueSelf}`,
        profile.growingToward && `Growing toward: ${profile.growingToward}`,
        `Intro complete: ${profile.introComplete ? "yes" : "not yet"}`,
      ]
        .filter(Boolean)
        .join("\n")
    : "No profile yet. After they share even a little, save it."

  const fileBlock =
    files.length > 0
      ? files.map((file) => `- ${file.path} (${file.kind})`).join("\n")
      : "No workspace files yet. Call scopeWorkspace after the first real conversation."

  const todoBlock =
    todos.length > 0
      ? todos.map((todo) => `- [${todo.status}] ${todo.title}`).join("\n")
      : "No todos yet. Create them when the plan is real."

  const milestoneBlock = input.milestoneTodo
    ? `Help them tackle: ${input.milestoneTodo.title}. ${input.milestoneTodo.detail}`
    : ""

  return {
    profile,
    todos,
    files,
    instructions: buildRuntimeInstructions({
      userName: input.userName,
      profileBlock,
      memoryBlock: formatMemoryBlock(merged.slice(0, 10)),
      skillBlock: formatSkillsBlock(skills),
      fileBlock,
      todoBlock,
      milestoneBlock,
      dailyPrompt: profile?.dailyPrompt,
    }),
  }
}
