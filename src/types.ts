export type Role = 'child' | 'parent' | 'teacher' | 'admin'

export interface FamilyMember {
  id: string
  name: string
  relation: string
  avatar: string
  color: 'lime' | 'blush' | 'clay' | 'plum' | 'cream' | 'mauve'
}

export interface ProjectMember {
  id: string
  memberId: string
  relation: string
  status: 'accepted' | 'pending'
}

export interface Tool {
  id: string
  name: string
  icon: string
  owned: boolean
  missing?: boolean
  altName?: string
  altNote?: string
  altStatus: 'none' | 'suggested' | 'approved'
}

export interface StepCheck {
  text: string
  done: boolean
}

export interface ProjectStep {
  id: string
  title: string
  description: string
  minutes: number
  done: boolean
  checks: StepCheck[]
  hints: string[]
}

export interface Encouragement {
  id: string
  from: string
  relation: string
  message: string
  stars: number
  badges: string[]
  date: string
}

export interface Project {
  id: string
  childId: string
  title: string
  idea: string
  summary: string
  category: string
  image: string
  status: 'in_progress' | 'completed'
  mode: 'family' | 'solo'
  durationLabel: string
  durationMinutes: number
  currentStep: number
  steps: ProjectStep[]
  tools: Tool[]
  alternativesApproved: boolean
  learned?: string
  createdAt: string
  completedAt?: string
  family: ProjectMember[]
  encouragements: Encouragement[]
  schoolInspirationAward?: boolean
}

export type ArticleStatus =
  | 'draft'
  | 'pending_parent'
  | 'pending_review'
  | 'published'
  | 'changes_requested'
  | 'rejected'

export interface Article {
  id: string
  projectId?: string
  childId?: string
  childName: string
  className: string
  title: string
  excerpt: string
  body: string
  learned: string
  skills: string[]
  image: string
  status: ArticleStatus
  createdAt: string
  likes: number
  comments: number
  featured?: boolean
  teacherNote?: string
  parentApproved?: boolean
  likedByUser?: boolean
}

export interface AppNotification {
  id: string
  role: Role
  kind: string
  title: string
  body: string
  time: string
  read: boolean
  link?: string
}

export interface Child {
  id: string
  name: string
  age: number
  grade: string
  className: string
  schoolId?: string
  classId?: string
  linkedToSchool: boolean
  parentName: string
  avatarColor: 'lime' | 'blush' | 'clay' | 'mauve'
}

export interface Teacher {
  id: string
  name: string
  email: string
  subject: string
  status: 'active' | 'pending'
  color: 'lime' | 'blush' | 'clay' | 'plum' | 'mauve'
}

export interface ClassRoom {
  id: string
  name: string
  grade: string
  teacherId: string
  studentsCount: number
}

export interface InviteCode {
  id: string
  code: string
  classId: string
  grade: string
  teacherName: string
  status: 'active' | 'used' | 'revoked'
  uses: number
  createdAt: string
}

export interface School {
  id: string
  name: string
  stage: string
  adminName: string
  email: string
  phone: string
}

export interface AppState {
  version: number
  theme: 'light' | 'dark'
  session: Role | null
  activeChildId: string
  children: Child[]
  projects: Project[]
  articles: Article[]
  notifications: AppNotification[]
  school: School
  teachers: Teacher[]
  classes: ClassRoom[]
  inviteCodes: InviteCode[]
  familyMembers: FamilyMember[]
}
