import { ref, watch, onMounted } from 'vue'

export interface PersonalInfo {
  name: string
  title: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
  website: string
  photo?: string // Base64 data URL
}

export interface WorkExperience {
  id: string
  company: string
  role: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  description: string // stored as raw text, lines are split by newlines for bullets
}

export interface Education {
  id: string
  school: string
  degree: string
  field: string
  location: string
  endDate: string
  gpa: string
}

export interface Project {
  id: string
  name: string
  role: string
  link: string
  startDate: string
  endDate: string
  description: string // stored as raw text, lines are split by newlines for bullets
}

export interface SkillCategory {
  id: string
  category: string
  keywords: string
}

export interface Language {
  id: string
  name: string
  proficiency: string
}

export interface Certification {
  id: string
  name: string
  issuer: string
  date: string
}

export interface ResumeStyle {
  template: 'classic' | 'modern' | 'minimal'
  fontSize: 'sm' | 'md' | 'lg'
  fontFamily: 'arial' | 'times' | 'georgia' | 'calibri' | 'helvetica'
  lineSpacing: 'compact' | 'normal' | 'loose'
  pageMargins: 'compact' | 'normal' | 'wide'
  showPhoto: boolean
  photoShape: 'circle' | 'square'
}

export interface SectionTitles {
  summary: string
  experience: string
  education: string
  projects: string
  skills: string
  certifications: string
  languages: string
}

export interface ResumeData {
  personal: PersonalInfo
  summary: string
  experience: WorkExperience[]
  education: Education[]
  projects: Project[]
  skills: SkillCategory[]
  languages: Language[]
  certifications: Certification[]
  styles: ResumeStyle
  sectionTitles?: SectionTitles
}

const STORAGE_KEY = 'ats_cv_generator_data'

export const defaultSectionTitles = (): SectionTitles => ({
  summary: 'Profil professionnel',
  experience: 'Expériences professionnelles',
  education: 'Formation',
  projects: 'Projets clés',
  skills: 'Compétences & Expertise',
  certifications: 'Certifications',
  languages: 'Langues'
})

const createEmptyResume = (): ResumeData => ({
  personal: {
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    website: '',
    photo: ''
  },
  summary: '',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  languages: [],
  certifications: [],
  styles: {
    template: 'modern',
    fontSize: 'md',
    fontFamily: 'arial',
    lineSpacing: 'normal',
    pageMargins: 'normal',
    showPhoto: false,
    photoShape: 'circle'
  },
  sectionTitles: defaultSectionTitles()
})

const sampleResumeData: ResumeData = {
  personal: {
    name: 'Alexandre Dubois',
    title: 'Ingénieur Full-Stack Senior',
    email: 'alexandre.dubois@email.com',
    phone: '+33 6 12 34 56 78',
    location: 'Paris, France',
    linkedin: 'linkedin.com/in/alexandre-dubois',
    github: 'github.com/alexandredubois',
    website: 'alexdubois.dev',
    photo: ''
  },
  summary: 'Ingénieur logiciel senior avec plus de 6 ans d\'expérience dans la conception, le développement et le déploiement d\'applications web robustes. Expert en TypeScript, Vue.js/Nuxt et Node.js. Reconnu pour sa capacité à optimiser les performances des plateformes web (+40%) et à encadrer des équipes de développeurs agiles pour livrer des produits de haute qualité.',
  experience: [
    {
      id: 'exp-1',
      company: 'TechNova Solutions',
      role: 'Lead Développeur Full-Stack',
      location: 'Paris, France (Hybride)',
      startDate: 'Jan 2024',
      endDate: 'Présent',
      current: true,
      description: 'Direction d\'une équipe de 5 développeurs pour refondre le tableau de bord SaaS avec Nuxt 3 et TypeScript, augmentant la vitesse de chargement de 45%.\nConception et implémentation d\'une architecture de microservices RESTful avec Node.js et PostgreSQL, supportant plus de 10 000 requêtes simultanées.\nMise en place de pipelines CI/CD via GitHub Actions, réduisant le temps de déploiement de 30 minutes à moins de 5 minutes.\nMentor auprès de développeurs juniors et mise en place de revues de code rigoureuses, augmentant la couverture de tests de 60% à 88%.'
    },
    {
      id: 'exp-2',
      company: 'Apex Global Corp',
      role: 'Développeur Full-Stack II',
      location: 'Lyon, France',
      startDate: 'Mar 2021',
      endDate: 'Déc 2023',
      current: false,
      description: 'Développement d\'interfaces utilisateur réactives et interactives avec Vue.js et Pinia, générant une hausse de 25% de l\'engagement utilisateur.\nOptimisation des index et requêtes de bases de données, réduisant le temps de réponse de la recherche de 1,2 seconde.\nCollaboration étroite avec les chefs de produit pour livrer plus de 15 fonctionnalités à fort impact en méthodologie Agile.\nRefactoring des modules backend existants, réduisant la consommation CPU du serveur de 15%.'
    }
  ],
  education: [
    {
      id: 'edu-1',
      school: 'Université Paris-Sorbonne',
      degree: 'Master en Informatique',
      field: 'Génie Logiciel & Systèmes Distribués',
      location: 'Paris, France',
      endDate: 'Mai 2020',
      gpa: 'Mention Bien'
    }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Plateforme d\'Analyses Web Open-Source',
      role: 'Créateur principal',
      link: 'github.com/alex/analytics',
      startDate: 'Juin 2023',
      endDate: 'Présent',
      description: 'Plateforme d\'analyse web légère et respectueuse de la vie privée construite avec Nuxt 3 et SQLite, utilisée par plus de 500 instances auto-hébergées.\nPrise en charge de graphiques en temps réel, géolocalisation anonymisée et chargement optimisé du script de suivi (<1 Ko).'
    },
    {
      id: 'proj-2',
      name: 'DevDoc AI',
      role: 'Développeur Full-Stack',
      link: 'devdoc.ai',
      startDate: 'Août 2022',
      endDate: 'Nov 2022',
      description: 'Générateur de documentation automatique basé sur l\'IA, analysant les dépôts de code pour produire des fichiers Markdown structurés en quelques secondes.\nUtilise l\'API OpenAI et une extraction rapide pour générer une documentation complète avec zéro configuration manuelle.'
    }
  ],
  skills: [
    {
      id: 'skill-1',
      category: 'Langages',
      keywords: 'JavaScript, TypeScript, Python, SQL, HTML5, CSS3, Go, Shell Scripting'
    },
    {
      id: 'skill-2',
      category: 'Frameworks & Bibliothèques',
      keywords: 'Vue.js, Nuxt.js, React, Node.js, Express, Fastify, Pinia, Vuex, TailwindCSS'
    },
    {
      id: 'skill-3',
      category: 'Outils & Bases de données',
      keywords: 'Git, Docker, PostgreSQL, SQLite, Redis, AWS, GitHub Actions, Vercel, Vitest, CI/CD'
    }
  ],
  languages: [
    {
      id: 'lang-1',
      name: 'Français',
      proficiency: 'Langue maternelle'
    },
    {
      id: 'lang-2',
      name: 'Anglais',
      proficiency: 'Courant / Bilingue (C1)'
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect - Associate',
      issuer: 'Amazon Web Services',
      date: 'Sep 2024'
    },
    {
      id: 'cert-2',
      name: 'Développeur certifié Vue.js',
      issuer: 'Vue School',
      date: 'Jan 2023'
    }
  ],
  styles: {
    template: 'modern',
    fontSize: 'md',
    fontFamily: 'arial',
    lineSpacing: 'normal',
    pageMargins: 'normal',
    showPhoto: false,
    photoShape: 'circle'
  },
  sectionTitles: defaultSectionTitles()
}

// Compression and decompression utilities
const compressData = async (dataStr: string): Promise<string> => {
  try {
    if (typeof CompressionStream !== 'undefined') {
      const stream = new Blob([dataStr]).stream()
      const compressedStream = stream.pipeThrough(new CompressionStream('deflate'))
      const response = new Response(compressedStream)
      const blob = await response.blob()
      const buffer = await blob.arrayBuffer()
      
      // Convert buffer to base64url safely in browser
      let binary = ''
      const bytes = new Uint8Array(buffer)
      const len = bytes.byteLength
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i])
      }
      const base64 = btoa(binary)
      return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }
  } catch (err) {
    console.warn('CompressionStream failed, falling back to standard base64:', err)
  }
  
  // Fallback to simple base64url
  const base64 = btoa(unescape(encodeURIComponent(dataStr)))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const decompressData = async (base64url: string): Promise<string> => {
  let base64 = base64url.replace(/-/g, '+').replace(/_/g, '/')
  while (base64.length % 4) base64 += '='
  
  try {
    if (typeof DecompressionStream !== 'undefined') {
      const binary = atob(base64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
      }
      const stream = new Blob([bytes]).stream()
      const decompressedStream = stream.pipeThrough(new DecompressionStream('deflate'))
      const response = new Response(decompressedStream)
      return await response.text()
    }
  } catch (err) {
    console.warn('DecompressionStream failed, trying fallback decoding:', err)
  }
  
  // Fallback to standard base64url decode
  return decodeURIComponent(escape(atob(base64)))
}

// Global shared state
const resumeData = ref<ResumeData>(createEmptyResume())
const isReadOnly = ref(false)

export const useResume = () => {
  // Load from localStorage or URL parameter on mounted
  const init = async (): Promise<'url' | 'local' | 'sample' | null> => {
    if (import.meta.client) {
      // 1. Try loading from URL hash fragment (pure client-side, avoids server 414 error)
      const hash = window.location.hash
      if (hash && hash.startsWith('#data=')) {
        const parts = hash.substring(6).split('&')
        const encodedData = parts[0]
        isReadOnly.value = parts.includes('view=readonly')
        try {
          const decompressed = await decompressData(encodedData)
          if (decompressed) {
            const parsed = JSON.parse(decompressed)
            if (!parsed.sectionTitles) {
              parsed.sectionTitles = defaultSectionTitles()
            }
            resumeData.value = parsed
            // Clear hash from URL so it doesn't clutter or bookmark with old data if they edit
            window.history.replaceState(null, '', window.location.pathname)
            return 'url'
          }
        } catch (e) {
          console.error('Failed to load shared CV data from URL hash:', e)
        }
      } else {
        isReadOnly.value = false
      }

      // 2. Fallback to localStorage
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        try {
          const parsed = JSON.parse(data)
          if (!parsed.sectionTitles) {
            parsed.sectionTitles = defaultSectionTitles()
          }
          resumeData.value = parsed
          return 'local'
        } catch (e) {
          console.error('Failed to parse resume data from storage, using empty.', e)
          resumeData.value = createEmptyResume()
          return null
        }
      } else {
        // Load sample by default so the page looks ready and beautiful
        resumeData.value = JSON.parse(JSON.stringify(sampleResumeData))
        return 'sample'
      }
    }
    return null
  }

  // Watch state changes and save to local storage
  watch(
    resumeData,
    (newData) => {
      if (import.meta.client) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
      }
    },
    { deep: true }
  )

  const loadSample = () => {
    resumeData.value = JSON.parse(JSON.stringify(sampleResumeData))
  }

  const clearAll = () => {
    resumeData.value = createEmptyResume()
  }

  const generateShareUrl = async (mode: 'edit' | 'readonly' = 'edit'): Promise<string> => {
    if (!import.meta.client) return ''
    const dataStr = JSON.stringify(resumeData.value)
    const compressed = await compressData(dataStr)
    const suffix = mode === 'readonly' ? '&view=readonly' : ''
    return `${window.location.origin}${window.location.pathname}#data=${compressed}${suffix}`
  }

  // Reordering helpers
  const moveItem = <T>(array: T[], index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const temp = array[index]
      array[index] = array[index - 1]
      array[index - 1] = temp
    } else if (direction === 'down' && index < array.length - 1) {
      const temp = array[index]
      array[index] = array[index + 1]
      array[index + 1] = temp
    }
  }

  // List manipulators
  const addExperience = () => {
    resumeData.value.experience.push({
      id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      company: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    })
  }

  const removeExperience = (id: string) => {
    resumeData.value.experience = resumeData.value.experience.filter((x) => x.id !== id)
  }

  const moveExperience = (index: number, direction: 'up' | 'down') => {
    moveItem(resumeData.value.experience, index, direction)
  }

  const addEducation = () => {
    resumeData.value.education.push({
      id: `edu-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      school: '',
      degree: '',
      field: '',
      location: '',
      endDate: '',
      gpa: ''
    })
  }

  const removeEducation = (id: string) => {
    resumeData.value.education = resumeData.value.education.filter((x) => x.id !== id)
  }

  const moveEducation = (index: number, direction: 'up' | 'down') => {
    moveItem(resumeData.value.education, index, direction)
  }

  const addProject = () => {
    resumeData.value.projects.push({
      id: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      role: '',
      link: '',
      startDate: '',
      endDate: '',
      description: ''
    })
  }

  const removeProject = (id: string) => {
    resumeData.value.projects = resumeData.value.projects.filter((x) => x.id !== id)
  }

  const moveProject = (index: number, direction: 'up' | 'down') => {
    moveItem(resumeData.value.projects, index, direction)
  }

  const addSkill = () => {
    resumeData.value.skills.push({
      id: `skill-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category: '',
      keywords: ''
    })
  }

  const removeSkill = (id: string) => {
    resumeData.value.skills = resumeData.value.skills.filter((x) => x.id !== id)
  }

  const moveSkill = (index: number, direction: 'up' | 'down') => {
    moveItem(resumeData.value.skills, index, direction)
  }

  const addLanguage = () => {
    resumeData.value.languages.push({
      id: `lang-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      proficiency: ''
    })
  }

  const removeLanguage = (id: string) => {
    resumeData.value.languages = resumeData.value.languages.filter((x) => x.id !== id)
  }

  const moveLanguage = (index: number, direction: 'up' | 'down') => {
    moveItem(resumeData.value.languages, index, direction)
  }

  const addCertification = () => {
    resumeData.value.certifications.push({
      id: `cert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      issuer: '',
      date: ''
    })
  }

  const removeCertification = (id: string) => {
    resumeData.value.certifications = resumeData.value.certifications.filter((x) => x.id !== id)
  }

  const moveCertification = (index: number, direction: 'up' | 'down') => {
    moveItem(resumeData.value.certifications, index, direction)
  }

  const printResume = () => {
    if (import.meta.client) {
      window.print()
    }
  }

  return {
    resumeData,
    isReadOnly,
    init,
    loadSample,
    clearAll,
    generateShareUrl,
    addExperience,
    removeExperience,
    moveExperience,
    addEducation,
    removeEducation,
    moveEducation,
    addProject,
    removeProject,
    moveProject,
    addSkill,
    removeSkill,
    moveSkill,
    addLanguage,
    removeLanguage,
    moveLanguage,
    addCertification,
    removeCertification,
    moveCertification,
    printResume
  }
}
