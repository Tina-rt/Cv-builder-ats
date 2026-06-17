<script setup lang="ts">
import { useResume } from '~/composables/useResume'

const { resumeData, printResume } = useResume()

// Helper to convert multiline text into bullet lists
const getBullets = (text: string): string[] => {
  if (!text) return []
  return text
    .split('\n')
    .map((line) => line.trim())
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
    <!-- Preview & Print Controls Bar -->
    <div class="preview-controls">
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
        <span style="font-size: 1.1rem; line-height: 1;">🖨️</span> Télécharger en PDF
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
                <h2 class="cv-section-title">Profil professionnel</h2>
                <div class="cv-summary">
                  <p>{{ resumeData.summary }}</p>
                </div>
              </div>

              <!-- WORK EXPERIENCE -->
              <div v-if="resumeData.experience.length > 0" class="cv-section">
                <h2 class="cv-section-title">Expériences professionnelles</h2>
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
                <h2 class="cv-section-title">Formation</h2>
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
                <h2 class="cv-section-title">Projets clés</h2>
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
                <h2 class="cv-section-title">Compétences & Expertise</h2>
                <div class="cv-skills-grid">
                  <div v-for="skill in resumeData.skills" :key="skill.id" class="cv-skill-line-wrapper" style="margin-bottom: 0.35rem;">
                    <!-- Multiline skills layout -->
                    <div v-if="skill.keywords.includes('\n')" class="cv-skill-multiline">
                      <span class="cv-skill-cat" style="display: block; font-weight: 700; margin-bottom: 0.2rem;">{{ skill.category }} :</span>
                      <ul class="cv-description-list" style="margin-top: 0.15rem;">
                        <li v-for="(bullet, index) in getBullets(skill.keywords)" :key="index">{{ bullet }}</li>
                      </ul>
                    </div>
                    <!-- Standard single-line layout -->
                    <div v-else class="cv-skill-line">
                      <span class="cv-skill-cat">{{ skill.category }} :</span>
                      <span>{{ skill.keywords }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- CERTIFICATIONS -->
              <div v-if="resumeData.certifications.length > 0" class="cv-section">
                <h2 class="cv-section-title">Certifications</h2>
                <div v-for="cert in resumeData.certifications" :key="cert.id" class="cv-item" style="margin-bottom: 0.35rem;">
                  <div class="cv-item-header">
                    <span><strong>{{ cert.name }}</strong> — {{ cert.issuer }}</span>
                    <span class="cv-item-meta">{{ cert.date }}</span>
                  </div>
                </div>
              </div>

              <!-- LANGUAGES -->
              <div v-if="resumeData.languages.length > 0" class="cv-section">
                <h2 class="cv-section-title">Langues</h2>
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
      <span style="font-size: 1.25rem;">💡</span>
      <div>
        <strong>Conseil pour enregistrer en PDF :</strong> Lorsque la fenêtre d'impression s'ouvre, sélectionnez <strong>Enregistrer au format PDF</strong> comme Destination. Réglez les Marges sur <strong>Aucun</strong> (ou Par défaut) et assurez-vous de <strong>décocher</strong> l'option Graphiques d'arrière-plan.
      </div>
    </div>
  </div>
</template>
