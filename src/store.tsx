import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import type {
  AppNotification,
  AppState,
  Article,
  Encouragement,
  FamilyMember,
  Project,
  Role,
} from './types'
import { buildTools, createInitialState, makeFamily } from './data'
import type { IdeaAnalysis } from './lib/ideas'

const STORAGE_KEY = 'malmoos-app-v3'

interface StoryInput {
  projectId?: string
  childId: string
  childName: string
  className: string
  title: string
  body: string
  learned: string
  image: string
  skills: string[]
  asDraft?: boolean
}

interface StoreValue {
  state: AppState
  setState: Dispatch<SetStateAction<AppState>>
  login: (role: Role) => void
  logout: () => void
  toggleTheme: () => void
  selectChild: (childId: string) => void
  addProjectFromAnalysis: (analysis: IdeaAnalysis, mode: 'family' | 'solo', tools: Project['tools'], familyIds: string[], idea: string, childId: string) => string
  updateProject: (id: string, updater: (p: Project) => Project) => void
  completeProject: (id: string, payload: { title: string; learned: string; durationMinutes: number; image?: string }) => void
  sendEncouragement: (projectId: string, enc: Omit<Encouragement, 'id' | 'date'>) => void
  submitStory: (input: StoryInput) => string
  approveParent: (articleId: string) => void
  rejectParent: (articleId: string, note: string) => void
  approveArticle: (articleId: string) => void
  requestChanges: (articleId: string, note: string) => void
  toggleLike: (articleId: string) => void
  addTeacher: (data: { name: string; email: string; subject: string }) => void
  addClass: (data: { name: string; grade: string; teacherId: string; studentsCount: number }) => void
  generateInviteCode: (classId: string) => string
  revokeInviteCode: (id: string) => void
  linkChildToSchool: (childId: string, code: string) => { ok: boolean; message: string }
  addChild: (data: { name: string; age: number; grade: string; members: string[] }) => void
  markNotificationsRead: (role: Role) => void
  pushNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed.version === 3 && Array.isArray(parsed.projects)) return parsed
    }
  } catch {
    // corrupted storage falls back to seed data
  }
  return createInitialState()
}

let counter = 0
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`

function withNotification(state: AppState, n: Omit<AppNotification, 'id' | 'time' | 'read'>): AppState {
  return {
    ...state,
    notifications: [{ ...n, id: uid('n'), time: 'الآن', read: false }, ...state.notifications],
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full (for example a large uploaded image) should not break the app
    }
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
  }, [state.theme])

  const value = useMemo<StoreValue>(() => {
    const login = (role: Role) => setState((s) => ({ ...s, session: role }))
    const logout = () => setState((s) => ({ ...s, session: null }))
    const toggleTheme = () => setState((s) => ({ ...s, theme: s.theme === 'light' ? 'dark' : 'light' }))
    const selectChild = (childId: string) => setState((s) => ({ ...s, activeChildId: childId }))

      const addProjectFromAnalysis: StoreValue['addProjectFromAnalysis'] = (analysis, mode, tools, familyIds, idea, childId) => {
      const id = uid('p')
      setState((s) => {
        const family: Project['family'] =
          mode === 'family'
            ? familyIds.map((memberId) => {
                const member = s.familyMembers.find((m) => m.id === memberId)
                return {
                  id: uid('pm'),
                  memberId,
                  relation: member?.relation ?? 'فرد من العائلة',
                  status: memberId === 'dad' ? ('pending' as const) : ('accepted' as const),
                }
              })
            : []
        const project: Project = {
          id,
          childId,
          title: analysis.title,
          idea,
          summary: analysis.summary,
          category: analysis.category,
          image: analysis.image,
          status: 'in_progress',
          mode,
          durationLabel: analysis.durationLabel,
          durationMinutes: analysis.durationMinutes,
          currentStep: 0,
          steps: analysis.steps,
          tools,
          alternativesApproved: tools.every((t) => t.owned || t.altStatus === 'approved'),
          createdAt: 'اليوم',
          family,
          encouragements: [],
          schoolInspirationAward: false,
        }
        return {
          ...s,
          projects: [project, ...s.projects],
          notifications: [
            {
              id: uid('n'),
              role: 'child' as const,
              kind: 'progress',
              title: `بدأت مشروع «${project.title}»`,
              body: `الخطة جاهزة في ${project.steps.length} خطوات. افتح المشروع ونفّذ الخطوة الأولى!`,
              time: 'الآن',
              read: false,
              link: `/child/project/${id}`,
            },
            ...s.notifications,
          ],
        }
      })
      return id
    }

    const updateProject: StoreValue['updateProject'] = (id, updater) => {
      setState((s) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? updater(p) : p)) }))
    }

    const completeProject: StoreValue['completeProject'] = (id, payload) => {
      setState((s) => {
        let childName = 'طفلك'
        const projects = s.projects.map((p) => {
          if (p.id !== id) return p
          const child = s.children.find((c) => c.id === p.childId)
          if (child) childName = child.name
          return {
            ...p,
            title: payload.title.trim() || p.title,
            learned: payload.learned.trim(),
            durationMinutes: payload.durationMinutes || p.durationMinutes,
            durationLabel: `${payload.durationMinutes || p.durationMinutes} دقيقة`,
            image: payload.image || p.image,
            status: 'completed' as const,
            completedAt: 'اليوم',
            currentStep: p.steps.length - 1,
            steps: p.steps.map((st) => ({ ...st, done: true, checks: st.checks.map((c) => ({ ...c, done: true })) })),
          }
        })
        return withNotification(
          { ...s, projects },
          {
            role: 'parent',
            kind: 'celebration',
            title: `أكمل ${childName} مشروع «${payload.title || 'جديد'}»!`,
            body: 'شاهد المشروع، وشاركه فرحته، وأرسل نجوم التشجيع ووسامًا مميزًا.',
            link: `/family/encourage/${id}`,
          },
        )
      })
    }

    const sendEncouragement: StoreValue['sendEncouragement'] = (projectId, enc) => {
      setState((s) => {
        const encFull: Encouragement = { ...enc, id: uid('e'), date: 'الآن' }
        const projects = s.projects.map((p) => (p.id === projectId ? { ...p, encouragements: [...p.encouragements, encFull] } : p))
        const project = projects.find((p) => p.id === projectId)
        return withNotification(
          { ...s, projects },
          {
            role: 'child',
            kind: 'encouragement',
            title: `وصلك تشجيع جديد من ${enc.relation}`,
            body: `«${enc.message}» — ${enc.stars} نجوم و${enc.badges.length} أوسمة جديدة!`,
            link: `/child/tree/${projectId}`,
          },
        )
      })
    }

    const submitStory: StoreValue['submitStory'] = (input) => {
      let articleId = ''
      setState((s) => {
        const existing = s.articles.find((a) => a.projectId && a.projectId === input.projectId && a.childId === input.childId)
        const isDraft = Boolean(input.asDraft)
        const previousWasChanges = existing?.status === 'changes_requested'
        const id = existing?.id ?? uid('art')
        articleId = id
        const nextStatus: Article['status'] = isDraft
          ? 'draft'
          : isDraft
            ? 'draft'
            : 'pending_parent'
        const article: Article = {
          id,
          projectId: input.projectId,
          childId: input.childId,
          childName: input.childName,
          className: input.className,
          title: input.title.trim(),
          excerpt: input.body.trim().slice(0, 110) + (input.body.trim().length > 110 ? '…' : ''),
          body: input.body.trim(),
          learned: input.learned.trim(),
          skills: input.skills.length ? input.skills : ['ابتكار'],
          image: input.image,
          status: existing?.status === 'published' ? 'published' : nextStatus,
          createdAt: existing?.createdAt ?? 'اليوم',
          likes: existing?.likes ?? 0,
          comments: existing?.comments ?? 0,
          featured: existing?.featured,
          parentApproved: false,
          teacherNote: isDraft ? existing?.teacherNote : previousWasChanges ? undefined : existing?.teacherNote,
        }
        const articles = existing ? s.articles.map((a) => (a.id === id ? article : a)) : [article, ...s.articles]
        let next: AppState = { ...s, articles }
        if (!isDraft && article.status === 'pending_parent') {
          next = withNotification(next, {
            role: 'parent',
            kind: 'approval',
            title: `طلب موافقة لنشر قصة «${article.title}»`,
            body: `كتب ${article.childName} قصته ويريد مشاركتها في الجريدة المدرسية. راجع المحتوى ثم وافق أو اطلب تعديلًا.`,
            link: `/family/approval/${id}`,
          })
        }
        return next
      })
      return articleId
    }

    const approveParent = (articleId: string) => {
      setState((s) => {
        const article = s.articles.find((a) => a.id === articleId)
        if (!article) return s
        const articles = s.articles.map((a) => (a.id === articleId ? { ...a, status: 'pending_review' as const, parentApproved: true } : a))
        return withNotification(
          { ...s, articles },
          {
            role: 'teacher',
            kind: 'review',
            title: `قصة جديدة بانتظار المراجعة: «${article.title}»`,
            body: `وافق ولي الأمر على نشر قصة ${article.childName}. راجع المحتوى ثم اعتمده للنشر.`,
            link: `/school/review/${articleId}`,
          },
        )
      })
    }

    const rejectParent = (articleId: string, note: string) => {
      setState((s) => {
        const article = s.articles.find((a) => a.id === articleId)
        if (!article) return s
        const articles = s.articles.map((a) =>
          a.id === articleId
            ? { ...a, status: 'changes_requested' as const, parentApproved: false, teacherNote: note || 'فضل ولي الأمر تأجيل النشر حاليًا.' }
            : a,
        )
        return withNotification(
          { ...s, articles },
          {
            role: 'child',
            kind: 'approval',
            title: 'ولي الأمر لم يوافق على النشر حاليًا',
            body: note || 'يمكنك تعديل القصة والمحاولة مرة أخرى، أو الاحتفاظ بها في معرضك الخاص.',
            link: article.projectId ? `/child/project/${article.projectId}/story` : '/child/tree',
          },
        )
      })
    }

    const approveArticle = (articleId: string) => {
      setState((s) => {
        const article = s.articles.find((a) => a.id === articleId)
        if (!article) return s
        const hasPublishedFeature = s.articles.some((a) => a.status === 'published' && a.featured)
        const articles = s.articles.map((a) =>
          a.id === articleId ? { ...a, status: 'published' as const, teacherNote: undefined, featured: !hasPublishedFeature } : a,
        )
        const projects = s.projects.map((p) =>
          article.projectId && p.id === article.projectId ? { ...p, schoolInspirationAward: true } : p,
        )
        let next: AppState = { ...s, articles, projects }
        next = withNotification(next, {
          role: 'child',
          kind: 'published',
          title: 'تم نشر مشروعك في الجريدة المدرسية!',
          body: `قصة «${article.title}» أصبحت متاحة لزملائك، وأضفنا وسام «ملهم المدرسة» إلى محفظتك.`,
          link: `/child/published/${articleId}`,
        })
        next = withNotification(next, {
          role: 'parent',
          kind: 'published',
          title: `نُشرت قصة ${article.childName} في الجريدة المدرسية`,
          body: `اعتمد المعلم قصة «${article.title}». احتفِ بهذه الخطوة!`,
          link: `/school/newspaper/${articleId}`,
        })
        return next
      })
    }

    const requestChanges = (articleId: string, note: string) => {
      setState((s) => {
        const article = s.articles.find((a) => a.id === articleId)
        if (!article) return s
        const articles = s.articles.map((a) => (a.id === articleId ? { ...a, status: 'changes_requested' as const, teacherNote: note } : a))
        return withNotification(
          { ...s, articles },
          {
            role: 'child',
            kind: 'review_edit',
            title: `المعلم يطلب تعديلًا بسيطًا على «${article.title}»`,
            body: note || 'أضف جملة عن الخطوة الأصعب، ثم أعد إرسال القصة.',
            link: article.projectId ? `/child/project/${article.projectId}/story` : '/child/tree',
          },
        )
      })
    }

    const toggleLike = (articleId: string) => {
      setState((s) => ({
        ...s,
        articles: s.articles.map((a) => {
          if (a.id !== articleId) return a
          const nextLiked = !a.likedByUser
          return { ...a, likedByUser: nextLiked, likes: a.likes + (nextLiked ? 1 : -1) }
        }),
      }))
    }

    const addTeacher: StoreValue['addTeacher'] = ({ name, email, subject }) => {
      setState((s) => ({
        ...s,
        teachers: [
          ...s.teachers,
          { id: uid('t'), name, email, subject, status: 'active', color: (['lime', 'mauve', 'blush', 'clay'] as const)[s.teachers.length % 4] },
        ],
      }))
    }

    const addClass: StoreValue['addClass'] = ({ name, grade, teacherId, studentsCount }) => {
      setState((s) => ({
        ...s,
        classes: [...s.classes, { id: uid('cl'), name, grade, teacherId, studentsCount }],
      }))
    }

    const generateInviteCode: StoreValue['generateInviteCode'] = (classId) => {
      const code = `MLM-${Math.floor(1000 + Math.random() * 8999)}`
      setState((s) => {
        const cls = s.classes.find((c) => c.id === classId) ?? s.classes[0]
        const teacher = s.teachers.find((t) => t.id === cls.teacherId)
        return {
          ...s,
          inviteCodes: [
            {
              id: uid('ic'),
              code,
              classId: cls.id,
              grade: cls.name,
              teacherName: teacher?.name ?? 'معلم الفصل',
              status: 'active',
              uses: 0,
              createdAt: 'الآن',
            },
            ...s.inviteCodes,
          ],
        }
      })
      return code
    }

    const revokeInviteCode = (id: string) => {
      setState((s) => ({
        ...s,
        inviteCodes: s.inviteCodes.map((c) => (c.id === id ? { ...c, status: 'revoked' } : c)),
      }))
    }

    const linkChildToSchool: StoreValue['linkChildToSchool'] = (childId, rawCode) => {
      const code = rawCode.trim().toUpperCase()
      const invite = state.inviteCodes.find((c) => c.code === code && c.status === 'active')
      if (!invite) {
        return { ok: false, message: 'الرمز غير صحيح أو منتهي الصلاحية. تأكد من الرمز مع المدرسة.' }
      }
      const cls = state.classes.find((c) => c.id === invite.classId)
      const teacher = state.teachers.find((t) => t.id === cls?.teacherId)
      setState((s) => {
        const children = s.children.map((c) =>
          c.id === childId
            ? {
                ...c,
                linkedToSchool: true,
                schoolId: s.school.id,
                classId: cls?.id,
                className: cls?.name ?? invite.grade,
                grade: cls?.grade ? `الصف ${cls.grade}` : c.grade,
              }
            : c,
        )
        const child = children.find((c) => c.id === childId)
        let next: AppState = {
          ...s,
          children,
          inviteCodes: s.inviteCodes.map((c) => (c.id === invite.id ? { ...c, uses: c.uses + 1 } : c)),
        }
        next = withNotification(next, {
          role: 'parent',
          kind: 'school_link',
          title: `تم ربط ${child?.name ?? 'الطفل'} بـ${s.school.name}`,
          body: `أصبح ${child?.name ?? 'الطفل'} في ${cls?.name ?? invite.grade} مع ${teacher?.name ?? 'معلم الفصل'}. معرضه الخاص وسجل تشجيعه يبقيان لكما فقط.`,
          link: '/family',
        })
        return next
      })
      return { ok: true, message: 'تم ربط الحساب بالمدرسة بنجاح. يمكن للطفل الآن إرسال قصص مشاريعه للمراجعة.' }
    }

    const addChild: StoreValue['addChild'] = ({ name, age, grade, members }) => {
      setState((s) => {
        const id = uid('c')
        const colors = ['lime', 'blush', 'mauve'] as const
        const child = {
          id,
          name,
          age,
          grade: `الصف ${grade}`,
          className: 'غير مرتبط بفصل بعد',
          linkedToSchool: false,
          parentName: 'ولي الأمر',
          avatarColor: colors[s.children.length % 3],
        }
        return {
          ...s,
          children: [...s.children, child],
          activeChildId: id,
          familyMembers: [
            ...s.familyMembers,
            ...members.map((relation, i) => ({
              id: `m-${id}-${i}`,
              name: `${relation} ${name}`,
              relation,
              avatar: ['🧑🏻', '👩🏻', '👦🏻', '👧🏻'][i % 4],
              color: colors[i % 3] as FamilyMember['color'],
            })),
          ],
        }
      })
    }

    const markNotificationsRead = (role: Role) => {
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
      }))
    }

    const pushNotification: StoreValue['pushNotification'] = (n) => {
      setState((s) => withNotification(s, n))
    }

    const resetDemo = () => {
      const fresh = createInitialState()
      setState(fresh)
    }

    return {
      state,
      setState,
      login,
      logout,
      toggleTheme,
      selectChild,
      addProjectFromAnalysis,
      updateProject,
      completeProject,
      sendEncouragement,
      submitStory,
      approveParent,
      rejectParent,
      approveArticle,
      requestChanges,
      toggleLike,
      addTeacher,
      addClass,
      generateInviteCode,
      revokeInviteCode,
      linkChildToSchool,
      addChild,
      markNotificationsRead,
      pushNotification,
      resetDemo,
    }
  }, [state])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export function toolsForFreshProject(missing: string[]) {
  return buildTools(missing)
}
