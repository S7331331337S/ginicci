export const OFFERING_IDS = ["business", "career", "partnerships", "knowledge"] as const

export type OfferingId = (typeof OFFERING_IDS)[number]

export type Offering = {
  id: OfferingId
  number: string
  title: string
  shortTitle: string
  description: string
  prompt: string
  nextMove: string
}

export const OFFERINGS: Offering[] = [
  {
    id: "business",
    number: "01",
    title: "Business Development",
    shortTitle: "Business",
    description:
      "Move a venture from idea to traction with the partners, operators, advisors, and resources that can solve your next problem.",
    prompt: "I have a venture that needs traction. Help me find the next move.",
    nextMove: "Name the outcome, the bottleneck, and who could unblock it.",
  },
  {
    id: "career",
    number: "02",
    title: "Career Development",
    shortTitle: "Career",
    description:
      "Build a deliberate path with skills, mentors, sponsors, and opportunities connected to the work you want to do next.",
    prompt: "I want a clearer career path and the people who can help me get there.",
    nextMove: "Name the role you want, the gap in the way, and the kind of sponsor you need.",
  },
  {
    id: "partnerships",
    number: "03",
    title: "Partnerships",
    shortTitle: "Partnerships",
    description:
      "Find and structure channel, referral, co-delivery, and joint-venture relationships with people and organizations that fit.",
    prompt: "I need the right partners — not a generic network, a fit for this work.",
    nextMove: "Name the relationship you need and what you can offer in return.",
  },
  {
    id: "knowledge",
    number: "04",
    title: "Knowledge & Skills",
    shortTitle: "Knowledge",
    description:
      "Learn against an outcome with programs, playbooks, and practitioner mentorship attached to the work in front of you.",
    prompt: "I need to learn something specific for the work in front of me.",
    nextMove: "Name the skill, the deadline, and the result it has to produce.",
  },
]

export function getOffering(id: string | null | undefined): Offering | undefined {
  if (!id) return undefined
  return OFFERINGS.find((offering) => offering.id === id)
}

export function isOfferingId(value: string): value is OfferingId {
  return (OFFERING_IDS as readonly string[]).includes(value)
}
