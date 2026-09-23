"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { setTodoStatus, type TodoStatus } from "@/lib/northstar/todos"

export async function updateTodoStatus(todoId: string, status: TodoStatus) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) return { saved: false as const }
  await setTodoStatus(session.user.id, todoId, status)
  revalidatePath("/dashboard")
  return { saved: true as const }
}
