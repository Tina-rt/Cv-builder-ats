<script setup lang="ts">
import { ref } from 'vue'
import { useResume } from '~/composables/useResume'

const {
  resumeData,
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
  moveCertification
} = useResume()

// Keep track of which accordion panels are open
const panels = ref({
  personal: true,
  summary: false,
  experience: false,
  education: false,
  projects: false,
  skills: false,
  languages: false,
  certifications: false
})

const togglePanel = (panel: keyof typeof panels.value) => {
  panels.value[panel] = !panels.value[panel]
}

const fileInput = ref<HTMLInputElement | null>(null)

const handlePhotoUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    const file = input.files[0]
    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        const img = new Image()
        img.onload = () => {
          // Resize the image to max 200x200 pixels to optimize URL compression and localStorage space
          const canvas = document.createElement('canvas')
          const MAX_WIDTH = 200
          const MAX_HEIGHT = 200
          let width = img.width
          let height = img.height

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width
              width = MAX_WIDTH
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height
              height = MAX_HEIGHT
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height)
            // Export as medium quality JPEG to keep string tiny (~8-15KB)
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75)
            resumeData.value.personal.photo = compressedBase64
            resumeData.value.styles.showPhoto = true
          }
        }
        img.src = e.target.result as string
      }
    }
    reader.readAsDataURL(file)
  }
}

const removePhoto = () => {
  resumeData.value.personal.photo = ''
  resumeData.value.styles.showPhoto = false
}
</script>

<template>
  <div class="resume-form-wrapper">
    <!-- 1. PERSONAL DETAILS -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('personal')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Coordonnées</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.personal }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.personal" class="section-content">
        <!-- Profile Photo -->
        <div class="form-group" style="margin-bottom: 1.25rem; background: rgba(15, 23, 42, 0.4); padding: 1rem; border-radius: 8px; border: 1px dashed rgba(255, 255, 255, 0.08);">
          <label style="margin-bottom: 0.5rem; display: block; font-size: 0.75rem;">Photo de profil (Optionnel)</label>
          <div style="display: flex; align-items: center; gap: 1rem;">
            <!-- Thumbnail preview -->
            <div v-if="resumeData.personal.photo" :style="{ borderRadius: resumeData.styles.photoShape === 'circle' ? '50%' : '8px' }" style="position: relative; width: 60px; height: 60px; overflow: hidden; background: #222; border: 2px solid var(--accent-color); flex-shrink: 0; transition: border-radius 0.2s ease;">
              <img :src="resumeData.personal.photo" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
            <div v-else :style="{ borderRadius: resumeData.styles.photoShape === 'circle' ? '50%' : '8px' }" style="width: 60px; height: 60px; background: #1e293b; display: flex; align-items: center; justify-content: center; color: var(--text-muted); border: 2px dashed rgba(255, 255, 255, 0.1); flex-shrink: 0; transition: border-radius 0.2s ease;">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="opacity: 0.4;"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </div>

            <!-- Upload controls -->
            <div style="display: flex; flex-direction: column; gap: 0.35rem; width: 100%;">
              <input type="file" ref="fileInput" accept="image/*" style="display: none;" @change="handlePhotoUpload" />
              <div style="display: flex; gap: 0.5rem;">
                <button type="button" class="btn btn-secondary btn-small" @click="fileInput?.click()">
                  Choisir une photo
                </button>
                <button v-if="resumeData.personal.photo" type="button" class="btn btn-danger btn-small" @click="removePhoto">
                  Supprimer
                </button>
              </div>
              <div style="display: flex; gap: 0.75rem; align-items: center; margin-top: 0.25rem; flex-wrap: wrap;">
                <label class="checkbox-label" style="text-transform: none; display: inline-flex; align-items: center;">
                  <input v-model="resumeData.styles.showPhoto" type="checkbox" />
                  Inclure la photo dans le CV
                </label>
                <div v-if="resumeData.styles.showPhoto" style="display: flex; align-items: center; gap: 0.25rem;">
                  <label style="margin-bottom: 0; font-size: 0.7rem; text-transform: none; padding-top: 2px;">Forme :</label>
                  <select v-model="resumeData.styles.photoShape" style="padding: 0.2rem 0.4rem; font-size: 0.75rem; border-radius: 6px; width: auto; background: #0f172a; border-color: var(--border-card); outline: none; height: auto;">
                    <option value="circle">Cercle</option>
                    <option value="square">Carré</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <small style="display: block; margin-top: 0.5rem; color: var(--text-muted); font-size: 0.7rem; line-height: 1.3;">
            💡 <em>La photo est automatiquement optimisée (200px max, compressée) pour réduire la taille du lien de partage.</em><br/>
            ⚠️ <strong>Note ATS :</strong> Les CV avec photo sont souvent rejetés par les systèmes de filtrage automatique (ATS) dans certains pays (comme les USA/Royaume-Uni). Décochez cette case pour les candidatures en ligne standard.
          </small>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="p-name">Nom complet</label>
            <input id="p-name" v-model="resumeData.personal.name" type="text" placeholder="Jean Dupont" />
          </div>
          <div class="form-group">
            <label for="p-title">Titre professionnel</label>
            <input id="p-title" v-model="resumeData.personal.title" type="text" placeholder="Développeur Full-Stack" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="p-email">Adresse e-mail</label>
            <input id="p-email" v-model="resumeData.personal.email" type="email" placeholder="jean.dupont@email.com" />
          </div>
          <div class="form-group">
            <label for="p-phone">Numéro de téléphone</label>
            <input id="p-phone" v-model="resumeData.personal.phone" type="tel" placeholder="+33 6 12 34 56 78" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="p-location">Localisation (Ville, Pays)</label>
            <input id="p-location" v-model="resumeData.personal.location" type="text" placeholder="Paris, France" />
          </div>
          <div class="form-group">
            <label for="p-website">Site web personnel</label>
            <input id="p-website" v-model="resumeData.personal.website" type="text" placeholder="jeandupont.dev" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="p-linkedin">Lien LinkedIn</label>
            <input id="p-linkedin" v-model="resumeData.personal.linkedin" type="text" placeholder="linkedin.com/in/nom-utilisateur" />
          </div>
          <div class="form-group">
            <label for="p-github">Lien GitHub</label>
            <input id="p-github" v-model="resumeData.personal.github" type="text" placeholder="github.com/nom-utilisateur" />
          </div>
        </div>
      </div>
    </div>

    <!-- 2. PROFESSIONAL SUMMARY -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('summary')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Profil professionnel</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.summary }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.summary" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.summary" type="text" placeholder="Profil professionnel" />
        </div>

        <div class="form-group">
          <label for="p-summary">Résumé du profil</label>
          <textarea
            id="p-summary"
            v-model="resumeData.summary"
            placeholder="Rédigez un résumé mettant en avant vos réalisations marquantes..."
          ></textarea>
        </div>
      </div>
    </div>

    <!-- 3. WORK EXPERIENCE -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('experience')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Expériences professionnelles</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.experience }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.experience" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.experience" type="text" placeholder="Expériences professionnelles" />
        </div>

        <div v-for="(exp, index) in resumeData.experience" :key="exp.id" class="repeatable-item">
          <div class="item-toolbar">
            <button class="btn btn-secondary btn-small" @click.stop="moveExperience(index, 'up')" :disabled="index === 0" title="Déplacer vers le haut">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
            <button class="btn btn-secondary btn-small" @click.stop="moveExperience(index, 'down')" :disabled="index === resumeData.experience.length - 1" title="Déplacer vers le bas">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button class="btn btn-danger btn-small" @click.stop="removeExperience(exp.id)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Supprimer
            </button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Entreprise / Organisation</label>
              <input v-model="exp.company" type="text" placeholder="TechNova Solutions" />
            </div>
            <div class="form-group">
              <label>Poste / Rôle</label>
              <input v-model="exp.role" type="text" placeholder="Développeur Full-Stack" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Localisation</label>
              <input v-model="exp.location" type="text" placeholder="Paris, France" />
            </div>
            <div class="form-group">
              <label class="checkbox-label" style="margin-top: 1.8rem;">
                <input v-model="exp.current" type="checkbox" />
                J'occupe actuellement ce poste
              </label>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Date de début</label>
              <input v-model="exp.startDate" type="text" placeholder="ex. Jan 2024" />
            </div>
            <div class="form-group" v-if="!exp.current">
              <label>Date de fin</label>
              <input v-model="exp.endDate" type="text" placeholder="ex. Présent ou Déc 2023" />
            </div>
          </div>

          <div class="form-group">
            <label>Missions & Réalisations (Une par ligne pour les puces)</label>
            <textarea
              v-model="exp.description"
              placeholder="ex. Direction d'une équipe de 5 développeurs pour refondre le produit principal..."
            ></textarea>
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; justify-content: center;" @click="addExperience">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Ajouter une expérience
        </button>
      </div>
    </div>

    <!-- 4. EDUCATION -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('education')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Formation</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.education }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.education" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.education" type="text" placeholder="Formation" />
        </div>

        <div v-for="(edu, index) in resumeData.education" :key="edu.id" class="repeatable-item">
          <div class="item-toolbar">
            <button class="btn btn-secondary btn-small" @click.stop="moveEducation(index, 'up')" :disabled="index === 0" title="Déplacer vers le haut">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
            <button class="btn btn-secondary btn-small" @click.stop="moveEducation(index, 'down')" :disabled="index === resumeData.education.length - 1" title="Déplacer vers le bas">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button class="btn btn-danger btn-small" @click.stop="removeEducation(edu.id)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Supprimer
            </button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Établissement / Université</label>
              <input v-model="edu.school" type="text" placeholder="Université de Paris" />
            </div>
            <div class="form-group">
              <label>Diplôme / Certificat</label>
              <input v-model="edu.degree" type="text" placeholder="Master ou Licence" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Domaine d'études</label>
              <input v-model="edu.field" type="text" placeholder="Informatique / Génie Logiciel" />
            </div>
            <div class="form-group">
              <label>Localisation</label>
              <input v-model="edu.location" type="text" placeholder="Paris, France" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Date d'obtention / de fin</label>
              <input v-model="edu.endDate" type="text" placeholder="ex. Mai 2022" />
            </div>
            <div class="form-group">
              <label>Moyenne / Mentions (Optionnel)</label>
              <input v-model="edu.gpa" type="text" placeholder="ex. Mention Bien" />
            </div>
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; justify-content: center;" @click="addEducation">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Ajouter une formation
        </button>
      </div>
    </div>

    <!-- 5. PROJECTS -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('projects')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Projets clés</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.projects }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.projects" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.projects" type="text" placeholder="Projets clés" />
        </div>

        <div v-for="(proj, index) in resumeData.projects" :key="proj.id" class="repeatable-item">
          <div class="item-toolbar">
            <button class="btn btn-secondary btn-small" @click.stop="moveProject(index, 'up')" :disabled="index === 0" title="Déplacer vers le haut">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
            <button class="btn btn-secondary btn-small" @click.stop="moveProject(index, 'down')" :disabled="index === resumeData.projects.length - 1" title="Déplacer vers le bas">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button class="btn btn-danger btn-small" @click.stop="removeProject(proj.id)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Supprimer
            </button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Nom du projet</label>
              <input v-model="proj.name" type="text" placeholder="Plateforme E-Commerce" />
            </div>
            <div class="form-group">
              <label>Rôle / Contribution</label>
              <input v-model="proj.role" type="text" placeholder="Développeur principal" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Lien du projet (URL)</label>
              <input v-model="proj.link" type="text" placeholder="github.com/nom-utilisateur/projet" />
            </div>
            <div class="form-group">
              <label>Dates (Début - Fin)</label>
              <input v-model="proj.startDate" type="text" placeholder="ex. Juin 2023 - Présent" />
            </div>
          </div>

          <div class="form-group">
            <label>Description du projet (Une par ligne pour les puces)</label>
            <textarea
              v-model="proj.description"
              placeholder="ex. Création de l'API de paiement avec Node.js et Stripe..."
            ></textarea>
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; justify-content: center;" @click="addProject">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Ajouter un projet
        </button>
      </div>
    </div>

    <!-- 6. SKILLS -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('skills')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Compétences & Expertise</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.skills }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.skills" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.skills" type="text" placeholder="Compétences & Expertise" />
        </div>

        <div v-for="(skill, index) in resumeData.skills" :key="skill.id" class="repeatable-item">
          <div class="item-toolbar">
            <button class="btn btn-secondary btn-small" @click.stop="moveSkill(index, 'up')" :disabled="index === 0" title="Déplacer vers le haut">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
            <button class="btn btn-secondary btn-small" @click.stop="moveSkill(index, 'down')" :disabled="index === resumeData.skills.length - 1" title="Déplacer vers le bas">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button class="btn btn-danger btn-small" @click.stop="removeSkill(skill.id)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Supprimer
            </button>
          </div>

          <div class="form-group">
            <label>Catégorie de compétence</label>
            <input v-model="skill.category" type="text" placeholder="ex. Langages ou Frameworks" />
          </div>

          <div class="form-group">
            <label>Compétences (Séparées par des virgules OU une par ligne)</label>
            <textarea
              v-model="skill.keywords"
              style="min-height: 70px;"
              placeholder="ex. JavaScript, TypeScript, Python..."
            ></textarea>
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; justify-content: center;" @click="addSkill">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Ajouter une catégorie de compétences
        </button>
      </div>
    </div>

    <!-- 7. LANGUAGES -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('languages')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Langues</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.languages }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.languages" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.languages" type="text" placeholder="Langues" />
        </div>

        <div v-for="(lang, index) in resumeData.languages" :key="lang.id" class="repeatable-item">
          <div class="item-toolbar">
            <button class="btn btn-secondary btn-small" @click.stop="moveLanguage(index, 'up')" :disabled="index === 0" title="Déplacer vers le haut">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
            <button class="btn btn-secondary btn-small" @click.stop="moveLanguage(index, 'down')" :disabled="index === resumeData.languages.length - 1" title="Déplacer vers le bas">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button class="btn btn-danger btn-small" @click.stop="removeLanguage(lang.id)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Supprimer
            </button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Langue</label>
              <input v-model="lang.name" type="text" placeholder="Français" />
            </div>
            <div class="form-group">
              <label>Niveau / Maîtrise</label>
              <input v-model="lang.proficiency" type="text" placeholder="Langue maternelle / Courant" />
            </div>
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; justify-content: center;" @click="addLanguage">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Ajouter une langue
        </button>
      </div>
    </div>

    <!-- 8. CERTIFICATIONS -->
    <div class="section-card">
      <div class="section-header" @click="togglePanel('certifications')">
        <div class="section-title-group">
          <div class="section-icon-dot"></div>
          <h3 class="section-title">Certifications</h3>
        </div>
        <svg class="section-chevron-svg" :class="{ expanded: panels.certifications }" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
      <div v-show="panels.certifications" class="section-content">
        <!-- Section Title Customizer -->
        <div class="form-group section-title-customizer" v-if="resumeData.sectionTitles">
          <label class="customizer-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            Titre personnalisé dans le CV
          </label>
          <input v-model="resumeData.sectionTitles.certifications" type="text" placeholder="Certifications" />
        </div>

        <div v-for="(cert, index) in resumeData.certifications" :key="cert.id" class="repeatable-item">
          <div class="item-toolbar">
            <button class="btn btn-secondary btn-small" @click.stop="moveCertification(index, 'up')" :disabled="index === 0" title="Déplacer vers le haut">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
            <button class="btn btn-secondary btn-small" @click.stop="moveCertification(index, 'down')" :disabled="index === resumeData.certifications.length - 1" title="Déplacer vers le bas">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button class="btn btn-danger btn-small" @click.stop="removeCertification(cert.id)">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              Supprimer
            </button>
          </div>

          <div class="form-group">
            <label>Nom de la certification</label>
            <input v-model="cert.name" type="text" placeholder="AWS Certified Cloud Practitioner" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Organisme de délivrance</label>
              <input v-model="cert.issuer" type="text" placeholder="Amazon Web Services" />
            </div>
            <div class="form-group">
              <label>Date d'obtention</label>
              <input v-model="cert.date" type="text" placeholder="ex. Sep 2024" />
            </div>
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; justify-content: center;" @click="addCertification">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Ajouter une certification
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Scoped form button padding tweaks */
.btn-secondary:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* Customizer styles */
.section-title-customizer {
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.08);
}

.customizer-label {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.7rem !important;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.35rem;
}

.customizer-label .lucide-icon {
  opacity: 0.6;
}

.section-chevron-svg {
  color: var(--text-secondary);
  transition: transform 0.2s ease;
}

.section-chevron-svg.expanded {
  transform: rotate(90deg);
}

/* Flex aligned icons inside buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
</style>
