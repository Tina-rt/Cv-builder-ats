<script setup lang="ts">
import { useResume } from '~/composables/useResume'

const { resumeData, printResume, isReadOnly } = useResume()

// Helper to convert multiline text into bullet lists
const getBullets = (text: string): string[] => {
  if (!text) return []
  return text
    .split('\n')
    .map((line) => {
      let l = line.trim()
      // Strip common bullet points at the beginning of the line
      l = l.replace(/^[•\-\*\u2022\u25E6\u2023\u2043\u25C6\u25A0]\s*/, '')
      return l
    })
    .filter((line) => line.length > 0)
}

// Check if personal details has at least some content
const hasPersonal = computed(() => {
  const p = resumeData.value.personal
  return p.name || p.title || p.email || p.phone || p.location || p.linkedin || p.github || p.website
})

// Check if any link is present
const hasContactLinks = computed(() => {
  const p = resumeData.value.personal
  return p.email || p.phone || p.location || p.linkedin || p.github || p.website
})
</script>

<template>
  <div class="preview-panel-inner" style="width: 100%; display: flex; flex-direction: column; align-items: center;">
    
    <!-- Recruiter (Read Only) Controls Bar -->
    <div v-if="isReadOnly" class="preview-controls recruiter-bar">
      <div class="recruiter-info">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide-icon"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        <span><strong>Mode Aperçu Recruteur</strong> — Lecture seule</span>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button class="btn btn-secondary" @click="isReadOnly = false" style="background: rgba(255, 255, 255, 0.05); border-color: rgba(255, 255, 255, 0.1);">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          Éditer ce CV
        </button>
        <button class="btn btn-primary" @click="printResume">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>
          Imprimer / PDF
        </button>
      </div>
    </div>

    <!-- Standard Preview & Print Controls Bar -->
    <div v-else class="preview-controls">
      <!-- Template Selection -->
      <div class="control-group">
        <label for="p-template">Modèle :</label>
        <select id="p-template" v-model="resumeData.styles.template">
          <option value="modern">Moderne Sans</option>
          <option value="classic">Classique Serif</option>
          <option value="minimal">Minimaliste</option>
        </select>
      </div>

      <!-- Font Family -->
      <div class="control-group">
        <label for="p-font">Police :</label>
        <select id="p-font" v-model="resumeData.styles.fontFamily">
          <option value="arial">Arial</option>
          <option value="helvetica">Helvetica</option>
          <option value="times">Times New Roman</option>
          <option value="georgia">Georgia</option>
          <option value="calibri">Calibri</option>
        </select>
      </div>

      <!-- Font Size -->
      <div class="control-group">
        <label for="p-size">Taille :</label>
        <select id="p-size" v-model="resumeData.styles.fontSize">
          <option value="sm">Petite (10pt)</option>
          <option value="md">Moyenne (11pt)</option>
          <option value="lg">Grande (12pt)</option>
        </select>
      </div>

      <!-- Spacing -->
      <div class="control-group">
        <label for="p-spacing">Interligne :</label>
        <select id="p-spacing" v-model="resumeData.styles.lineSpacing">
          <option value="compact">Compacte</option>
          <option value="normal">Normale</option>
          <option value="loose">Espacée</option>
        </select>
      </div>

      <!-- Margins -->
      <div class="control-group">
        <label for="p-margins">Marges :</label>
        <select id="p-margins" v-model="resumeData.styles.pageMargins">
          <option value="compact">Étroites (0.5 in)</option>
          <option value="normal">Normales (0.75 in)</option>
          <option value="wide">Larges (1.0 in)</option>
        </select>
      </div>

      <button class="btn btn-primary" @click="printResume">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>
        Télécharger en PDF
      </button>
    </div>

    <!-- Paper Container -->
    <div
      class="resume-paper"
      :class="[
        `tpl-${resumeData.styles.template}`,
        `font-${resumeData.styles.fontFamily}`,
        `size-${resumeData.styles.fontSize}`,
        `spacing-${resumeData.styles.lineSpacing}`,
        `margin-${resumeData.styles.pageMargins}`
      ]"
    >
      <!-- Print Layout Table acting as margins on every page -->
      <table class="print-layout-table">
        <thead>
          <tr class="print-spacer-row">
            <td><div class="print-header-spacer"></div></td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <!-- HEADER -->
              <div v-if="hasPersonal" class="cv-header" :class="{ 'has-photo': resumeData.styles.showPhoto && resumeData.personal.photo }">
                <div class="cv-header-text">
                  <h1 v-if="resumeData.personal.name" class="cv-name">{{ resumeData.personal.name }}</h1>
                  <div v-if="resumeData.personal.title" class="cv-title">{{ resumeData.personal.title }}</div>
                  
                  <div v-if="hasContactLinks" class="cv-contact">
                    <span v-if="resumeData.personal.email">{{ resumeData.personal.email }}</span>
                    <span v-if="resumeData.personal.phone">{{ resumeData.personal.phone }}</span>
                    <span v-if="resumeData.personal.location">{{ resumeData.personal.location }}</span>
                    <span v-if="resumeData.personal.website">{{ resumeData.personal.website }}</span>
                    <span v-if="resumeData.personal.linkedin">{{ resumeData.personal.linkedin }}</span>
                    <span v-if="resumeData.personal.github">{{ resumeData.personal.github }}</span>
                  </div>
                </div>

                <!-- Photo -->
                <div v-if="resumeData.styles.showPhoto && resumeData.personal.photo" class="cv-photo-container" :class="`shape-${resumeData.styles.photoShape}`">
                  <img :src="resumeData.personal.photo" class="cv-photo" />
                </div>
              </div>

              <!-- SUMMARY -->
              <div v-if="resumeData.summary" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.summary || 'Profil professionnel' }}</h2>
                <div class="cv-summary">
                  <p>{{ resumeData.summary }}</p>
                </div>
              </div>

              <!-- WORK EXPERIENCE -->
              <div v-if="resumeData.experience.length > 0" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.experience || 'Expériences professionnelles' }}</h2>
                <div v-for="exp in resumeData.experience" :key="exp.id" class="cv-item">
                  <div class="cv-item-header">
                    <span class="cv-item-title">{{ exp.company }}</span>
                    <span class="cv-item-meta">{{ exp.location }}</span>
                  </div>
                  <div class="cv-item-subtitle">
                    <span>{{ exp.role }}</span>
                    <span class="cv-item-meta">{{ exp.startDate }} – {{ exp.current ? 'Présent' : exp.endDate }}</span>
                  </div>
                  <ul v-if="getBullets(exp.description).length > 0" class="cv-description-list">
                    <li v-for="(bullet, index) in getBullets(exp.description)" :key="index">{{ bullet }}</li>
                  </ul>
                </div>
              </div>

              <!-- EDUCATION -->
              <div v-if="resumeData.education.length > 0" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.education || 'Formation' }}</h2>
                <div v-for="edu in resumeData.education" :key="edu.id" class="cv-item">
                  <div class="cv-item-header">
                    <span class="cv-item-title">{{ edu.school }}</span>
                    <span class="cv-item-meta">{{ edu.location }}</span>
                  </div>
                  <div class="cv-item-subtitle">
                    <span>{{ edu.degree }}{{ edu.field ? ' en ' + edu.field : '' }}</span>
                    <span class="cv-item-meta">{{ edu.endDate }}</span>
                  </div>
                  <div v-if="edu.gpa" class="cv-item-meta" style="margin-top: -0.25rem; font-style: italic; font-size: 0.85rem; color: #444;">
                    {{ edu.gpa }}
                  </div>
                </div>
              </div>

              <!-- PROJECTS -->
              <div v-if="resumeData.projects.length > 0" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.projects || 'Projets clés' }}</h2>
                <div v-for="proj in resumeData.projects" :key="proj.id" class="cv-item">
                  <div class="cv-item-header">
                    <span class="cv-item-title">{{ proj.name }}</span>
                    <span class="cv-item-meta" v-if="proj.startDate">{{ proj.startDate }} – {{ proj.endDate }}</span>
                  </div>
                  <div class="cv-item-subtitle" v-if="proj.role || proj.link">
                    <span>{{ proj.role }}</span>
                    <span class="cv-item-meta" v-if="proj.link">{{ proj.link }}</span>
                  </div>
                  <ul v-if="getBullets(proj.description).length > 0" class="cv-description-list">
                    <li v-for="(bullet, index) in getBullets(proj.description)" :key="index">{{ bullet }}</li>
                  </ul>
                </div>
              </div>

              <!-- SKILLS -->
              <div v-if="resumeData.skills.length > 0" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.skills || 'Compétences & Expertise' }}</h2>
                <div class="cv-skills-grid">
                  <div v-for="skill in resumeData.skills" :key="skill.id" class="cv-skill-line-wrapper" style="margin-bottom: 0.35rem;">
                    <!-- Multiline skills layout -->
                    <div v-if="skill.keywords.includes('\n')" class="cv-skill-multiline">
                      <span v-if="skill.category" class="cv-skill-cat" style="display: block; font-weight: 700; margin-bottom: 0.2rem;">{{ skill.category }} :</span>
                      <ul class="cv-description-list" style="margin-top: 0.15rem;">
                        <li v-for="(bullet, index) in getBullets(skill.keywords)" :key="index">{{ bullet }}</li>
                      </ul>
                    </div>
                    <!-- Standard single-line layout -->
                    <div v-else class="cv-skill-line">
                      <span v-if="skill.category" class="cv-skill-cat">{{ skill.category }} :</span>
                      <span>{{ skill.keywords }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- CERTIFICATIONS -->
              <div v-if="resumeData.certifications.length > 0" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.certifications || 'Certifications' }}</h2>
                <div v-for="cert in resumeData.certifications" :key="cert.id" class="cv-item" style="margin-bottom: 0.35rem;">
                  <div class="cv-item-header">
                    <span><strong>{{ cert.name }}</strong> — {{ cert.issuer }}</span>
                    <span class="cv-item-meta">{{ cert.date }}</span>
                  </div>
                </div>
              </div>

              <!-- LANGUAGES -->
              <div v-if="resumeData.languages.length > 0" class="cv-section">
                <h2 class="cv-section-title">{{ resumeData.sectionTitles?.languages || 'Langues' }}</h2>
                <div class="cv-skills-grid">
                  <div v-for="lang in resumeData.languages" :key="lang.id" class="cv-skill-line">
                    <span class="cv-skill-cat" style="min-width: 100px;">{{ lang.name }} :</span>
                    <span>{{ lang.proficiency }}</span>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr class="print-spacer-row">
            <td><div class="print-footer-spacer"></div></td>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- Print Tip Help Alert -->
    <div class="print-tip">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
      <div>
        <strong>Conseil pour enregistrer en PDF :</strong> Lorsque la fenêtre d'impression s'ouvre, sélectionnez <strong>Enregistrer au format PDF</strong> comme Destination. Réglez les Marges sur <strong>Aucun</strong> (ou Par défaut) et assurez-vous de <strong>décocher</strong> l'option Graphiques d'arrière-plan.
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Recruiter bar styles */
.recruiter-bar {
  border-left: 4px solid var(--accent-color);
  background: rgba(30, 41, 59, 0.6) !important;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.recruiter-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-primary);
  font-size: 0.85rem;
}
.recruiter-info svg {
  color: var(--accent-color);
}
</style>
