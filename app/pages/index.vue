<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useResume } from '~/composables/useResume'

const { init, loadSample, clearAll, generateShareUrl, isReadOnly } = useResume()

const isSharing = ref(false)
const toastMessage = ref('')
const toastType = ref<'success' | 'info' | 'error'>('success')
const showToast = ref(false)

let toastTimeout: any = null

const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
  if (toastTimeout) clearTimeout(toastTimeout)
  toastMessage.value = message
  toastType.value = type
  showToast.value = true
  toastTimeout = setTimeout(() => {
    showToast.value = false
  }, 4000)
}

const shareResume = async (mode: 'edit' | 'readonly') => {
  isSharing.value = true
  try {
    const url = await generateShareUrl(mode)
    await navigator.clipboard.writeText(url)
    const label = mode === 'readonly' ? 'lecture seule' : 'édition'
    triggerToast(`Lien de partage (${label}) copié dans le presse-papiers ! 🔗`, 'success')
  } catch (err) {
    console.error('Failed to copy share link:', err)
    triggerToast('Échec de la copie du lien.', 'error')
  } finally {
    isSharing.value = false
  }
}

// Initialize state on mount (loads local storage, URL sharing parameters, or default sample data)
onMounted(async () => {
  const loadSource = await init()
  if (loadSource === 'url') {
    const modeLabel = isReadOnly.value ? 'en lecture seule' : 'avec droits d\'édition'
    triggerToast(`Données du CV chargées ${modeLabel} ! ✨`, 'info')
  }
})
</script>

<template>
  <div class="app-container">
    <!-- Header (Hidden in read-only mode for recruiters) -->
    <header v-if="!isReadOnly" class="header">
      <div class="logo-container">
        <div class="logo-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
        </div>
        <div class="logo-text">Générateur de CV ATS</div>
        <div class="logo-badge">Optimisé ATS</div>
      </div>
      <div class="header-actions">
        <!-- Share for Reading (Recruiter View) -->
        <button class="btn btn-primary" @click="shareResume('readonly')" :disabled="isSharing">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          Partager (Lecture)
        </button>
        <!-- Share for Editing -->
        <button class="btn btn-secondary" @click="shareResume('edit')" :disabled="isSharing">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          Partager (Édition)
        </button>
        <!-- Load Sample -->
        <button class="btn btn-secondary" @click="loadSample">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
          Exemple
        </button>
        <!-- Clear Form -->
        <button class="btn btn-danger" @click="clearAll">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
          Vider
        </button>
      </div>
    </header>

    <!-- Main Grid Workspace -->
    <main class="main-workspace" :class="{ 'readonly-mode': isReadOnly }">
      <!-- Editor Form (Left side) - Hidden if read only -->
      <section v-if="!isReadOnly" class="editor-panel">
        <ResumeForm />
      </section>

      <!-- Preview Paper (Right side or Full width if read only) -->
      <section class="preview-panel" :class="{ 'readonly-mode': isReadOnly }">
        <ResumePreview />
      </section>
    </main>

    <!-- Toast Notifications -->
    <div class="toast-container">
      <Transition name="toast-fade">
        <div v-if="showToast" class="toast" :class="toastType">
          <div class="toast-icon">
            <svg v-if="toastType === 'success'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
            <svg v-else-if="toastType === 'info'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--error)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12" y1="17" y2="17"/></svg>
          </div>
          <div class="toast-message">{{ toastMessage }}</div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
/* Toast Notification CSS */
.toast-container {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 999;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  min-width: 320px;
  max-width: 450px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 1rem 1.25rem;
  color: var(--text-primary);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast.success {
  border-left: 4px solid var(--success);
}

.toast.info {
  border-left: 4px solid var(--accent-color);
}

.toast.error {
  border-left: 4px solid var(--error);
}

.toast-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.toast-message {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;
}

/* Toast Vue Transitions */
.toast-fade-enter-from {
  opacity: 0;
  transform: translateY(1.5rem) scale(0.95);
}
.toast-fade-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}
.toast-fade-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(1rem) scale(0.95);
}
</style>
